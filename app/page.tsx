
import Head from 'next/head';
import "ag-grid-community/styles/ag-grid.css"; 
import "ag-grid-community/styles/ag-theme-quartz.css"; 

import Header from "@/components/LandingPageComponents/Header";
import Hero from "@/components/LandingPageComponents/Hero";
import LogoTicker from "@/components/LandingPageComponents/LogoTicker";
import ProductShowcase from "@/components/LandingPageComponents/ProductShowcase";
import Pricing from "@/components/LandingPageComponents/Pricing";
import Testimonials from "@/components/LandingPageComponents/Testimonials"
import CallToAction from "@/components/LandingPageComponents/CallToAction";
import Footer from "@/components/LandingPageComponents/Footer";
import BlogSlider from "@/components/LandingPageComponents/BlogSlider";
import AboutUs from "@/components/LandingPageComponents/AboutUs";
import OurTeam from "@/components/LandingPageComponents/OurTeam";
import BlogsPage from '@/components/AdminComponents/BlogGeneration/BlogPage';



const Home: React.FC = () => {
  return (
    <main >
     <>
      <Head>
        <title>Cow Record</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
      {/* <Login/> */}
      <Header />
      <Hero/>
      <LogoTicker />
      <AboutUs/>
      <ProductShowcase  />
      <Pricing/>
      <Testimonials/>
      <CallToAction/>
      <BlogSlider/>
      <OurTeam/>      
      <Footer/>
     {/* <BlogsPage/> */}
      </div>
    </>
    
    </main>
  );
}

export default Home;