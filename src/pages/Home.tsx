import { useEffect } from 'react'
import Hero from '../components/home/Hero'
import { GroupMarquee } from '../components/home/SectionsA'
import { FieldProof } from '../components/home/SectionsB'
import { Leadership, Events, FinalCTA, DropletRail } from '../components/home/SectionsC'
import { ScrollStory } from '../components/home/v2/ScrollStory'
import { CropSelector } from '../components/home/v2/CropSelector'
import { SeedsV2, NumbersV2, Distribution } from '../components/home/v2/Sections'

export default function Home() {
  useEffect(() => {
    document.title = 'Indus Crop Care | Crop Protection, Plant Nutrition & INDAS F1 Hybrid Seeds'
    const c = document.querySelector('link[rel="canonical"]'); if (c) c.setAttribute('href', 'https://www.induscropcare.in/')
  }, [])
  return (
    <>
      <Hero />
      <GroupMarquee />
      <DropletRail />
      <ScrollStory />
      <CropSelector />
      <SeedsV2 />
      <NumbersV2 />
      <FieldProof />
      <Distribution />
      <Leadership />
      <Events />
      <FinalCTA />
    </>
  )
}
