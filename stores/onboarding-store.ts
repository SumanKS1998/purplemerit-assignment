import { create } from "zustand"

import type { CreatorFont } from "@/lib/creator-theme"

export type CreatorProfile = {
  firstName: string
  lastName: string
  username: string
  photo: string
  contact: string
}

type OnboardingStore = {
  profile: CreatorProfile | null
  selectedColor: string
  selectedFont: CreatorFont
  setProfile: (profile: CreatorProfile) => void
  setSelectedColor: (color: string) => void
  setSelectedFont: (font: CreatorFont) => void
}

export const useOnboardingStore = create<OnboardingStore>()((set) => ({
  profile: null,
  selectedColor: "#592eff",
  selectedFont: "Geist",
  setProfile: (profile) => set({ profile }),
  setSelectedColor: (selectedColor) => set({ selectedColor }),
  setSelectedFont: (selectedFont) => set({ selectedFont }),
}))
