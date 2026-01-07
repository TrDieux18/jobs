import React, { useEffect, useState } from 'react'
import { Hero } from '../../components/Home/Hero'
import { FeaturedJobs } from '../../components/Home/FeaturedJobs'
import { AIFeaturesBanner } from '../../components/Home/AIFeaturesBanner'

export const Home = () => {

  return (
    <div>
      <Hero />
      <div className="max-w-screen-2xl container mx-auto xl:px-24 px-4">
        <AIFeaturesBanner />
      </div>
      <FeaturedJobs />
    </div>
  )
}