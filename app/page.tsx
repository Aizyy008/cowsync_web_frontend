import Image from "next/image";
import Head from 'next/head';
import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css"; // Mandatory CSS required by the Data Grid
import "ag-grid-community/styles/ag-theme-quartz.css"; // Optional Theme applied to the Data Grid
import Login from "./Login/Login";


const Home: React.FC = () => {
  return (
    <main >
     <>
      <Head>
        <title>Cow Record</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
      <Login/>
      </div>
    </>
    
    </main>
  );
}

export default Home;