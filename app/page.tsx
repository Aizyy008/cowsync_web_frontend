import Image from "next/image";
import Head from 'next/head';
import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css"; // Mandatory CSS required by the Data Grid
import "ag-grid-community/styles/ag-theme-quartz.css"; // Optional Theme applied to the Data Grid
import Login from "./Login/Login";
import Header from "@/components/LandingPageComponents/Header";
import Hero from "@/components/LandingPageComponents/Hero";
import LogoTicker from "@/components/LandingPageComponents/LogoTicker";
import ProductShowcase from "@/components/LandingPageComponents/ProductShowcase";
import Pricing from "@/components/LandingPageComponents/Pricing";
import Testimonials from "@/components/LandingPageComponents/Testimonials"
import CallToAction from "@/components/LandingPageComponents/CallToAction";
import Footer from "@/components/LandingPageComponents/Footer";
import BlogSlider from "@/components/LandingPageComponents/BlogSlider";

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
      <ProductShowcase  />
      <Pricing/>
      <Testimonials/>
      <BlogSlider/>
      <CallToAction/>
      <Footer/>
      </div>
    </>
    
    </main>
  );
}

export default Home;