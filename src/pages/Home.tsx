import { useEffect } from 'react'
import Hero from '../components/home/Hero'
import { GroupMarquee, NeedPicker, Journey, SoilEdge, Numbers } from '../components/home/SectionsA'
import { FieldProof, SeedsFan, VideoMoment, Network } from '../components/home/SectionsB'
import { Leadership, Events, FinalCTA, DropletRail } from '../components/home/SectionsC'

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
      <NeedPicker />
      <Journey />
      <SoilEdge />
      <Numbers />
      <FieldProof />
      <SeedsFan />
      <VideoMoment />
      <Network />
      <Leadership />
      <Events />
      <FinalCTA />
    </>
  )
}
