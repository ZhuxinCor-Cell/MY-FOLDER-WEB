'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

export default function Home() {
  const [photos, setPhotos] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [caption, setCaption] = useState('')

  // Load photos dari localStorage
  useEffect(() => {
    const savedPhotos = localStorage.getItem('galleryPhotos')
    if (savedPhotos) {
      setPhotos(JSON.parse(savedPhotos))
    }
  }, [])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!selectedFile) {
      alert('Pilih foto terlebih dahulu!')
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('photo', selectedFile)
      formData.append('caption', caption)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload gagal')
      }

      const data = await response.json()
      
      // Simpan ke localStorage
      const newPhoto = {
        id: data.id,
        url: data.url,
        caption: caption || 'Tanpa judul',
        timestamp: new Date().toISOString()
      }
      
      const updatedPhotos = [newPhoto, ...photos]
      setPhotos(updatedPhotos)
      localStorage.setItem('galleryPhotos', JSON.stringify(updatedPhotos))
      
      // Reset form
      setSelectedFile(null)
      setCaption('')
      e.target.reset()
      
      alert('Foto berhasil diupload!')
    } catch (error) {
      console.error('Error:', error)
      alert('Gagal upload foto. Silakan coba lagi.')
    } finally {
      setIsUploading(false)
    }
  }

  const deletePhoto = (id) => {
    if (confirm('Yakin ingin menghapus foto ini?')) {
      const updatedPhotos = photos.filter(photo => photo.id !== id)
      setPhotos(updatedPhotos)
      localStorage.setItem('galleryPhotos', JSON.stringify(updatedPhotos))
    }
  }

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          📸 Kegiatan e Wong Mumet
        </h1>

        {/* Form Upload */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Upload Foto Baru</h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pilih Foto
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul/Keterangan
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Masukkan judul foto..."
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={isUploading}
              className={`w-full py-2 px-4 rounded-md text-white font-semibold ${
                isUploading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } transition-colors`}
            >
              {isUploading ? 'Mengupload...' : '📤 Upload Foto'}
            </button>
          </form>
        </div>

        {/* Galeri Foto */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {photos.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-white rounded-lg shadow-md">
              <p className="text-gray-500 text-lg">Belum ada foto. Upload foto pertama Anda!</p>
            </div>
          ) : (
            photos.map((photo) => (
              <div key={photo.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-64 w-full">
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    className="object-cover w-full h-full"
                    onError={(e) => {
                      e.target.src = '/placeholder-image.jpg'
                    }}
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 text-lg mb-1">
                    {photo.caption}
                  </h3>
                  <p className="text-sm text-gray-500 mb-3">
                    {new Date(photo.timestamp).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                  <button
                    onClick={() => deletePhoto(photo.id)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}