import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'

export async function POST(request) {
  try {
    const formData = await request.formData()
    const file = formData.get('photo')
    const caption = formData.get('caption') || ''

    if (!file) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 400 }
      )
    }

    // Validasi tipe file
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Format file tidak didukung. Gunakan JPG, PNG, GIF, atau WEBP' },
        { status: 400 }
      )
    }

    // Validasi ukuran file (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Ukuran file terlalu besar. Maksimal 5MB' },
        { status: 400 }
      )
    }

    // Generate nama file unik
    const fileExtension = path.extname(file.name)
    const fileName = `${uuidv4()}${fileExtension}`
    
    // Simpan file (untuk production Vercel, gunakan penyimpanan cloud)
    // Karena Vercel tidak menyimpan file secara permanen, kita simpan sebagai base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    // Konversi ke base64 untuk disimpan di localStorage
    const base64 = buffer.toString('base64')
    const dataUrl = `data:${file.type};base64,${base64}`

    return NextResponse.json({
      success: true,
      id: uuidv4(),
      url: dataUrl,
      caption: caption,
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupload foto' },
      { status: 500 }
    )
  }
}

// Konfigurasi untuk Next.js
export const config = {
  api: {
    bodyParser: false,
  },
}