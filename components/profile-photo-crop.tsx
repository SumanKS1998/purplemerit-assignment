"use client"

import { useState } from "react"
import Cropper, { type Area, type Point } from "react-easy-crop"
import { Image as ImageIcon } from "lucide-react"

import styles from "./profile-photo-crop.module.css"

type ProfilePhotoCropProps = {
  image: string
  onCancel: () => void
  onSave: (croppedPhoto: string) => void
}

function cropImage(imageSrc: string, area: Area) {
  return new Promise<string>((resolve, reject) => {
    const image = new window.Image()

    image.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(area.width)
      canvas.height = Math.round(area.height)
      const context = canvas.getContext("2d")

      if (!context) {
        reject(new Error("Unable to create an image crop."))
        return
      }

      context.drawImage(
        image,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        canvas.width,
        canvas.height
      )
      resolve(canvas.toDataURL("image/jpeg", 0.92))
    }

    image.onerror = () => reject(new Error("Unable to load this image."))
    image.src = imageSrc
  })
}

export default function ProfilePhotoCrop({
  image,
  onCancel,
  onSave,
}: ProfilePhotoCropProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1.5)
  const [croppedArea, setCroppedArea] = useState<Area | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  async function savePhoto() {
    if (!croppedArea) return

    setIsSaving(true)
    setError("")

    try {
      const croppedPhoto = await cropImage(image, croppedArea)
      onSave(croppedPhoto)
    } catch {
      setError("Unable to crop this photo. Please choose another image.")
      setIsSaving(false)
    }
  }

  return (
    <div className={styles.cropMain}>
      <h2 className={styles.cropTitle}>Crop your photo</h2>
      <p className={styles.cropDescription}>
        For best results, use a PNG or JPG image at least 300 × 300px.
      </p>

      <div className={styles.cropViewport}>
        <Cropper
          aspect={1}
          crop={crop}
          cropShape="round"
          image={image}
          maxZoom={3}
          onCropChange={setCrop}
          onCropComplete={(_, area) => setCroppedArea(area)}
          onZoomChange={setZoom}
          showGrid={false}
          zoom={zoom}
        />
      </div>

      <div className={styles.zoomControl}>
        <ImageIcon size={16} strokeWidth={1.7} aria-hidden="true" />
        <input
          aria-label="Zoom photo"
          max="3"
          min="1"
          onChange={(event) => setZoom(Number(event.currentTarget.value))}
          step="0.01"
          type="range"
          value={zoom}
        />
        <ImageIcon size={20} strokeWidth={1.7} aria-hidden="true" />
      </div>

      {error && <p className={styles.cropError}>{error}</p>}

      <div className={styles.cropActions}>
        <button
          className={styles.cancelButton}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <button
          className={styles.saveButton}
          disabled={!croppedArea || isSaving}
          onClick={savePhoto}
          type="button"
        >
          {isSaving ? "Saving…" : "Save Photo"}
        </button>
      </div>
    </div>
  )
}
