import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { supabase } from '@/lib/supabaseClient';

async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadImages(userId: string, files: File[]): Promise<string[]> {
  const useDataUrl = String(import.meta.env.VITE_USE_DATA_URL_UPLOAD || '').toLowerCase() === 'true';
  const urls: string[] = [];
  if (useDataUrl) {
    // Dev fallback: store images as data URLs directly; no storage required
    for (const file of files) {
      urls.push(await fileToDataUrl(file));
    }
    return urls;
  }

  // Try Supabase Storage first if bucket and client are configured
  const supabaseBucket = import.meta.env.VITE_SUPABASE_STORAGE_BUCKET;
  if (supabaseBucket && supabase) {
    try {
      return await uploadImagesToSupabase(supabaseBucket, files, `posts/${userId}`);
    } catch (err) {
      console.error('Supabase upload failed, trying Firebase:', err);
    }
  }

  // Fallback to Firebase Storage
  try {
    for (const file of files) {
      const path = `posts/${userId}/${Date.now()}-${file.name}`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      urls.push(url);
    }
    return urls;
  } catch (err) {
    console.error('Firebase storage also failed, using data URLs:', err);
    // If all storage fails, fall back to data URLs for development
    for (const file of files) {
      urls.push(await fileToDataUrl(file));
    }
    return urls;
  }
}

/**
 * Upload images to Supabase Storage
 * @param bucket - The name of the Supabase storage bucket
 * @param files - Array of File objects to upload
 * @param folder - Optional folder path within the bucket (e.g., 'posts', 'avatars')
 * @returns Array of public URLs for the uploaded files
 */
export async function uploadImagesToSupabase(
  bucket: string,
  files: File[],
  folder: string = 'posts'
): Promise<string[]> {
  if (!supabase) {
    throw new Error('Supabase client not initialized');
  }

  const urls: string[] = [];
  
  for (const file of files) {
    try {
      const fileName = `${folder}/${Date.now()}-${file.name}`;
      
      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Error uploading to Supabase:', error);
        throw error;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName);

      if (urlData?.publicUrl) {
        urls.push(urlData.publicUrl);
      }
    } catch (err) {
      console.error('Failed to upload to Supabase, falling back to data URL:', err);
      // Fallback to data URL if Supabase upload fails
      urls.push(await fileToDataUrl(file));
    }
  }
  
  return urls;
}

/**
 * Delete an image from Supabase Storage
 * @param bucket - The name of the Supabase storage bucket
 * @param filePath - The path to the file in the bucket
 * @returns Success status
 */
export async function deleteImageFromSupabase(
  bucket: string,
  filePath: string
): Promise<boolean> {
  if (!supabase) {
    console.error('Supabase client not initialized');
    return false;
  }

  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) {
      console.error('Error deleting from Supabase:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Failed to delete from Supabase:', err);
    return false;
  }
}


