"use client";
import React, { useState, useEffect, ChangeEvent } from "react";
import ReactPlayer from 'react-player';
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { motion } from "framer-motion";
import MedicineImage from "../../assets/no-medicine.jpeg";
import { useRouter, useSearchParams } from 'next/navigation';
import Image from "next/image";
import { SelectChangeEvent } from "@mui/material";


type Severity = 'L' | 'M' | 'H'; // Define severities
type Disease = 'LSD' | 'MS' | 'FMD'; // Define diseases

interface DiseasePrevention {
  whyItHappens: string[];
  symptoms: string[];
  howToOvercome: string[];
  necessarySteps: string[];
  homeRemedies: string[];
  preventionMeasures: string[];
  whyItSpreads: string[];
  videoUrl: string;
}

interface PreventionInfo {
  [key: string]: {
    [key in Severity]: DiseasePrevention;
  };
}
// Define DISEASE_OPTIONS and SEVERITY_OPTIONS
const DISEASE_OPTIONS = [
  { value: 'LSD', label: 'Lumpy Skin Disease' },
  { value: 'MS', label: 'Mastitis' },
  { value: 'FMD', label: 'Foot and Mouth Disease' }
];

const SEVERITY_OPTIONS = [
  { value: 'L', label: 'Low' },
  { value: 'M', label: 'Medium' },
  { value: 'H', label: 'High' }
];

const PREVENTION_INFO: PreventionInfo = {
  LSD: {
    L: {
      whyItHappens: [
        "Lumpy Skin Disease is caused by the Capripoxvirus and is spread primarily by biting insects, such as mosquitoes, flies, and ticks. It can also spread through direct contact between infected and healthy animals, contaminated feed, water, or equipment."
      ],
      symptoms: [
        "Small, round lumps on the skin, often found around the neck, head, and legs.",
        "Mild fever (usually low-grade).",
        "Loss of appetite and slight weight loss.",
        "Swelling of lymph nodes.",
        "Lesions may appear on the mucous membranes such as the mouth and eyes, though not always severe."
      ],
      howToOvercome: [
        "In the case of low-severity LSD, the infection usually resolves on its own with mild supportive care, including keeping the cow in a calm environment. However, it's important to monitor the animal’s health regularly."
      ],
      necessarySteps: [
        "Isolate infected animals to prevent the disease from spreading.",
        "Keep the affected cow in a clean and well-ventilated space to reduce stress.",
        "Use insect control methods, such as insecticides, and apply mosquito netting to prevent further transmission from insect vectors.",
        "Ensure proper hydration and nutrition to boost the cow’s immune system.",
        "Treat secondary bacterial infections if any lesions become infected."
      ],
      homeRemedies: [
        "Neem Oil: Used to soothe itching and reduce inflammation. It has antiseptic properties that may help prevent secondary infection.",
        "Aloe Vera Gel: Apply on skin lesions for its cooling and healing properties.",
        "Turmeric Paste: A natural anti-inflammatory that can help reduce swelling and speed up healing.",
        "Garlic and Ginger: Adding these to the cow’s diet helps boost the immune system and may reduce fever.",
        "Honey: Applying honey to lesions can promote faster healing and soothe irritation."
      ],
      preventionMeasures: [
        "Vaccination: The most effective prevention method for LSD. Ensure the cow is vaccinated, especially during outbreaks.",
        "Insect Control: Use insecticides and repellents to manage flies, mosquitoes, and ticks. Implement fly traps and insect screens around animal housing.",
        "Quarantine New Animals: Isolate new cattle for at least two weeks before introducing them to the herd to ensure they are not carrying the virus.",
        "Hygiene and Sanitation: Regularly clean and disinfect the cow's living area, feeding and watering equipment, and milking tools to prevent viral spread.",
        "Proper Nutrition: Provide balanced nutrition with adequate vitamins, minerals, and proteins to help support the immune system."
      ],
      whyItSpreads: [
        "LSD spreads through insect vectors, direct contact, and contaminated feed, water, or equipment. To stop it, vector control is crucial, along with quarantine measures for new animals. Thorough disinfection and vaccination are the most effective methods of controlling the spread."
      ],
      videoUrl: "https://www.youtube.com/watch?v=by1s8u7EWgQ&t=5s"
    },
    M: {
      whyItHappens: [
        "Lumpy Skin Disease at medium severity can occur when an animal is exposed to a higher number of insect vectors or more severe strain of the virus, or if there is a delay in isolating the infected animal."
      ],
      symptoms: [
        "Larger, more numerous lumps on the skin, often found all over the body.",
        "A more pronounced fever (104°F or higher).",
        "Severe loss of appetite and milk production.",
        "Swelling in multiple areas such as the face, limbs, or genitals.",
        "Lesions are more noticeable and may also be found inside the mouth, eyes, and on the udder.",
        "Swollen lymph nodes and weakness."
      ],
      howToOvercome: [
        "For medium severity, additional veterinary treatment is often required. Antibiotics may be prescribed to prevent secondary bacterial infections, and fluids may be administered to prevent dehydration."
      ],
      necessarySteps: [
        "Provide fluids, electrolytes, and vitamins to maintain hydration and nutritional status.",
        "Use anti-inflammatory medications to reduce swelling and fever.",
        "Apply topical ointments on skin lesions for comfort and healing.",
        "Isolate infected animals immediately to prevent the spread.",
        "Administer antibiotics to prevent secondary infections in lesions.",
        "Monitor for any signs of complications like pneumonia or severe dehydration, which may require emergency treatment."
      ],
      homeRemedies: [
        "Aloe Vera and Turmeric Paste: A soothing and antibacterial combination for external use on skin lesions.",
        "Coconut Oil: Known for its moisturizing properties, coconut oil can help keep the skin hydrated and prevent cracking.",
        "Eucalyptus Oil: Used as a repellent for insects, it may help prevent further infections and reduce inflammation.",
        "Ginger: Can be boiled with water and given to cows to improve immunity and reduce fever.",
        "Probiotics: Adding probiotics to the cow's feed can help restore gut health and support overall immune function."
      ],
      preventionMeasures: [
        "Vector Control: Ensure proper fly, mosquito, and tick control through sprays, repellents, and insect traps.",
        "Vaccination: Vaccinate all cows in the herd against LSD before the disease becomes widespread.",
        "Biosecurity: Control animal movements and avoid sharing equipment between infected and healthy animals.",
        "Environmental Management: Keep barns, stalls, and pastures clean and dry to reduce the likelihood of insect infestation. Install insect nets around animal housing areas.",
        "Good Milking Practices: Keep milking equipment clean and disinfected to prevent the virus from spreading through contaminated equipment."
      ],
      whyItSpreads: [
        "The disease spreads mainly through insect vectors and direct animal-to-animal contact. Preventing it requires proper quarantine, insect control, vaccination, and hygiene."
      ],
      videoUrl: "https://www.youtube.com/watch?v=7BoP92zul7U"
    },
    H: {
      whyItHappens: [
        "High severity of LSD is typically associated with a large-scale outbreak in which a high number of cows are infected at once, usually due to poor vaccination coverage, a large number of insects, or inadequate quarantine measures."
      ],
      symptoms: [
        "Large, painful lumps covering most of the body.",
        "High fever (above 105°F), lethargy, and lack of appetite.",
        "Severe swelling, including areas around the eyes, face, and genitals.",
        "Significant loss of milk production, potentially leading to a complete cessation of milk.",
        "Large lesions in the mouth, eyes, and on the udder, which may interfere with breathing and eating.",
        "Risk of secondary infections like pneumonia or mastitis due to the weakened immune system."
      ],
      howToOvercome: [
        "Immediate veterinary intervention is crucial. Antibiotics, anti-inflammatory medications, and fluids are needed to manage symptoms. In severe cases, isolation and intensive care may be required."
      ],
      necessarySteps: [
        "Veterinary Care: Quick veterinary attention for treatment, including administration of antibiotics, anti-inflammatory drugs, and antivirals (if applicable).",
        "Fluid Therapy: Administer IV fluids and electrolytes to combat dehydration and maintain metabolic balance.",
        "Environmental Control: Ensure the cow is housed in a cool, clean, and low-stress environment.",
        "Supplementation: Provide additional vitamins, minerals, and energy supplements to support recovery."
      ],
      homeRemedies: [
        "Neem Oil and Turmeric Paste: A potent combination for soothing irritation and reducing inflammation around the lumps.",
        "Cabbage Leaves: Apply fresh cabbage leaves to swollen areas to reduce inflammation.",
        "Lemon Juice: Known for its anti-inflammatory properties, lemon juice can be given with water to help reduce fever.",
        "Epsom Salt: Used in warm baths for the cow to reduce swelling in the limbs and body.",
        "Garlic: Including garlic in the cow’s diet to improve immune function and fight infections."
      ],
      preventionMeasures: [
        "Vaccination: Ensure all cows in the herd are vaccinated against LSD, especially during outbreaks.",
        "Insect Control: Ensure continuous use of insecticides and keep animal housing free of insects. Consider spraying the entire farm with insecticide if necessary.",
        "Quarantine: Immediately isolate infected animals from the herd and do not allow new animals into the farm without quarantine.",
        "Hygiene: Clean and disinfect all tools, equipment, and the barn thoroughly. Clean the cows regularly and ensure their living spaces are dry and free of insects.",
        "Monitoring: Regularly check all cows for symptoms of LSD to ensure early detection and prompt action."
      ],
      whyItSpreads: [
        "LSD spreads rapidly in areas with poor insect control and inadequate hygiene practices. To stop it, rigorous vector control, vaccination, proper sanitation, and quarantine measures must be implemented."
      ],
      videoUrl: "https://www.youtube.com/watch?v=Bgc7aKWYKKs"
    }
  },
  MS: {
    L: {
      whyItHappens: [
        "Low-severity mastitis is usually caused by minor infections, often due to improper milking techniques, minor trauma, or environmental factors. It may also be caused by poor hygiene during milking or in the barn."
      ],
      symptoms: [
        "Slight swelling of the udder, with no significant changes in milk.",
        "Milk may appear slightly abnormal, but not visibly clotted or thick.",
        "Cow may show mild discomfort, but no major pain."
      ],
      howToOvercome: [
        "Mild cases often resolve with better milking hygiene and care, including proper cleaning of the udder before and after milking."
      ],
      necessarySteps: [
        "Regular milking hygiene.",
        "Proper cleaning of the udder before and after milking.",
        "Use of well-maintained milking machines.",
        "Apply cold compresses to the udder to reduce swelling.",
        "Add garlic and ginger to the diet to boost the immune system."
      ],
      homeRemedies: [
        "Garlic and Ginger: Known for boosting the immune system.",
        "Warm Compress: Soothing and helps reduce swelling.",
        "Honey: Helps with healing and has antibacterial properties."
      ],
      preventionMeasures: [
        "Proper hygiene and milking techniques.",
        "Regular checks for udder health and temperature monitoring.",
        "Minimize stress and ensure cows have adequate nutrition."
      ],
      whyItSpreads: [
        "Mastitis can spread if cows are milked with contaminated equipment or if the udder is not cleaned properly."
      ],
      videoUrl: "https://www.youtube.com/watch?v=R_RNJUUHWF4&t=32s"
    },
    M: {
      whyItHappens: [
        "Medium-severity mastitis is typically caused by a moderate bacterial infection, often as a result of improper milking techniques, minor injuries to the udder, or unsanitary conditions in the barn or milking equipment."
      ],
      symptoms: [
        "Moderate swelling and redness in the udder.",
        "Milk may have a slightly thick or clotted appearance, with small amounts of pus or blood.",
        "Cow may experience mild pain when the udder is touched.",
        "Slight decrease in milk yield."
      ],
      howToOvercome: [
        "Medium-severity mastitis generally requires veterinary treatment. Antibiotics may be prescribed to treat the infection, along with improved milking techniques and udder hygiene."
      ],
      necessarySteps: [
        "Immediately treat with prescribed antibiotics or antimicrobial agents as recommended by the vet.",
        "Apply cold compresses to the udder to reduce swelling and inflammation.",
        "Ensure that milking equipment is sanitized thoroughly and use disposable liners.",
        "Provide extra care with nutrition to boost the cow’s immune system and facilitate recovery.",
        "Monitor for signs of worsening symptoms or the development of systemic infection, which may require more aggressive treatment."
      ],
      homeRemedies: [
        "Cold Compress: Apply a cold compress to the udder to reduce swelling and pain.",
        "Garlic and Ginger: Both are known for their natural antimicrobial properties and can be added to the cow’s diet to help combat infection.",
        "Cabbage Leaves: Apply fresh cabbage leaves to the udder to help reduce swelling and discomfort.",
        "Honey and Turmeric Paste: A soothing antibacterial paste can be applied externally to aid in the healing of the udder."
      ],
      preventionMeasures: [
        "Strict milking hygiene practices to prevent bacterial entry into the udder.",
        "Regular cleaning and disinfecting of the milking equipment and barn.",
        "Routine udder inspection to detect early signs of infection.",
        "Reduce stress in cows to ensure optimal health and prevent injury to the udder.",
        "Ensure proper nutrition, including supplements to boost the immune system."
      ],
      whyItSpreads: [
        "Mastitis can spread through poor milking hygiene, contaminated equipment, and direct contact between cows. To prevent it, milking equipment must be sanitized regularly, and cows should be monitored for early signs of infection."
      ],
      videoUrl: "https://www.youtube.com/watch?v=R_RNJUUHWF4&t=32s"
    },
    H: {
      whyItHappens: [
        "High-severity mastitis is often caused by a severe bacterial infection or trauma to the udder, resulting from improper milking practices, infections from dirty milking equipment, or environmental contamination. It may also be exacerbated by underlying health conditions such as stress or poor nutrition."
      ],
      symptoms: [
        "Severe swelling, redness, and warmth in the udder.",
        "Milk appears clotted, thick, and may contain pus or blood.",
        "Cow experiences significant pain and may show signs of distress when the udder is touched.",
        "Significant decrease in milk production, possibly ceasing entirely.",
        "Fever and overall weakness, with possible signs of systemic infection such as lethargy and reduced appetite."
      ],
      howToOvercome: [
        "High-severity mastitis requires immediate veterinary intervention. Antibiotics and possibly pain relief medications are necessary. In severe cases, surgery may be required to drain abscesses or treat systemic infection."
      ],
      necessarySteps: [
        "Immediate veterinary care for prescription antibiotics and potentially anti-inflammatory medications.",
        "Provide IV fluids and electrolytes to manage dehydration and systemic infection.",
        "Perform milk culling, where infected milk is discarded to prevent contamination.",
        "Implement frequent milking to reduce pressure on the infected udder, but only under veterinary guidance.",
        "Monitor for signs of septicemia or mastitis complications such as udder abscesses or blood poisoning."
      ],
      homeRemedies: [
        "Garlic and Ginger: Known for their strong antibacterial properties, garlic and ginger can be included in the cow’s feed to support recovery.",
        "Warm Compress: Applying a warm compress can help increase blood flow and relieve some of the pain in the udder.",
        "Epsom Salt Bath: Use a diluted solution of Epsom salt for soothing pain and inflammation.",
        "Turmeric and Honey Paste: A healing paste that has both anti-inflammatory and antibacterial properties, which can help with external healing."
      ],
      preventionMeasures: [
        "Implementing optimal milking hygiene, including sterilizing all milking equipment before and after each use.",
        "Regularly inspect cows for udder health and immediately treat any signs of infection.",
        "Ensure cows are housed in a clean, dry environment to minimize the risk of bacterial infections.",
        "Increase focus on cow comfort, ensuring they are not stressed, which can lower immunity.",
        "Feed cows a balanced diet with sufficient vitamins, minerals, and energy to keep their immune system strong."
      ],
      whyItSpreads: [
        "High-severity mastitis spreads quickly through infected milk, contaminated equipment, and poor sanitation. To stop it, rigorous hygiene, proper isolation, and the immediate treatment of any infected cows are necessary."
      ],
      videoUrl: "https://www.youtube.com/watch?v=3Jb9k1DlXLQ"
    }
  },
  FMD: {
    L: {
      whyItHappens: [
        "Low-severity foot and mouth disease is caused by a mild strain of the virus, usually from direct contact with infected animals or contaminated feed, water, and equipment. It may also result from exposure to infected animals in poorly managed farms or markets."
      ],
      symptoms: [
        "Mild fever and slight lameness.",
        "Blisters or sores around the mouth, hooves, and udder, but they are not as severe or extensive.",
        "Slight reduction in milk yield.",
        "Animals may be slightly lethargic but can still eat and drink normally."
      ],
      howToOvercome: [
        "Low-severity cases often resolve with supportive care. Isolation of infected animals, hydration, and rest can help recovery. Veterinary care may involve topical treatments for blisters."
      ],
      necessarySteps: [
        "Quarantine the infected animals to prevent further spread of the virus.",
        "Provide adequate hydration and nutrition to affected animals.",
        "Treat any open sores or blisters with antiseptic solutions to prevent secondary infections.",
        "Monitor the animals closely for any worsening symptoms, and consult a veterinarian for further advice."
      ],
      homeRemedies: [
        "Herbal teas (e.g., chamomile) may help to soothe inflammation in the mouth.",
        "Adding honey to the animal’s feed can soothe sore mouths and improve recovery time.",
        "Warm water with apple cider vinegar may be used to clean the mouth sores gently."
      ],
      preventionMeasures: [
        "Ensure proper sanitation and disinfect equipment, housing, and feeding areas.",
        "Quarantine any new animals for at least two weeks before introducing them to the herd.",
        "Reduce contact with animals from other farms or markets that may be carrying the virus.",
        "Vaccination programs may help prevent outbreaks, depending on regional guidelines."
      ],
      whyItSpreads: [
        "Foot and mouth disease spreads rapidly through direct contact with infected animals, contaminated feed and water, and air droplets. The virus can also be spread by humans, vehicles, and farming equipment if not properly sanitized."
      ],
      videoUrl: "https://www.youtube.com/watch?v=2XGJZ2-8Ln0"
    },
    M: {
      whyItHappens: [
        "Medium-severity foot and mouth disease is caused by a more virulent strain of the virus, leading to a greater level of infection and symptoms. It is often spread by close contact with infected animals, contaminated equipment, or water sources."
      ],
      symptoms: [
        "Higher fever, more severe lameness, and difficulty walking.",
        "Visible blisters or sores that may rupture, leading to excessive pain and difficulty eating.",
        "Noticeable reduction in milk production and appetite.",
        "Animals may be significantly lethargic and show signs of dehydration."
      ],
      howToOvercome: [
        "Medium-severity cases require more intensive veterinary care. Animals may need antibiotics to prevent secondary infections and pain relief medications to reduce discomfort."
      ],
      necessarySteps: [
        "Quarantine infected animals immediately and prevent contact with healthy animals.",
        "Provide IV fluids to prevent dehydration and maintain nutritional support.",
        "Apply antiseptic to all blisters and sores to prevent infection.",
        "Consult a veterinarian for possible antibiotic or antiviral treatments to manage symptoms and reduce viral load."
      ],
      homeRemedies: [
        "Aloe Vera: Can be applied to blisters to help reduce inflammation and promote healing.",
        "Garlic: Known for its antimicrobial properties, garlic can be added to feed to support immune function.",
        "Saltwater gargle or rinse to clean any sores in the mouth area."
      ],
      preventionMeasures: [
        "Strict quarantine procedures for any new animals and thorough disinfection of all equipment and feeding areas.",
        "Isolate affected animals from healthy ones, especially if multiple animals are showing symptoms.",
        "Vaccinate cattle and other livestock according to local guidelines for disease prevention."
      ],
      whyItSpreads: [
        "The virus spreads quickly through saliva, milk, and feces. It can also spread through contaminated farm equipment, vehicles, and clothing."
      ],
      videoUrl: "https://www.youtube.com/watch?v=Q8llEK_gLsM"
    },
    H: {
      whyItHappens: [
        "High-severity foot and mouth disease is caused by a highly virulent strain of the virus, which can spread rapidly across herds. This severity often results in more intense symptoms, and it can be fatal if not treated immediately. It can be transmitted through infected animals, contaminated food, water, and equipment."
      ],
      symptoms: [
        "High fever, extreme lameness, and animals struggling to walk or stand.",
        "Severe blisters that may rupture and become infected, causing deep lesions in the mouth, hooves, and other areas.",
        "Massive reduction in milk production, potentially ceasing altogether.",
        "Animals may exhibit severe weakness, refusal to eat or drink, and severe dehydration.",
        "In some cases, foot and mouth disease at this stage can lead to organ failure and death."
      ],
      howToOvercome: [
        "High-severity cases require immediate veterinary care, often involving antiviral treatments, antibiotics for secondary infections, and pain relief. Severe cases may require isolation and culling of infected animals to prevent further spread."
      ],
      necessarySteps: [
        "Isolate all infected animals immediately and restrict movement of animals within the farm or nearby areas.",
        "Provide supportive care, including IV fluids and electrolytes to combat dehydration.",
        "Administer prescribed antiviral drugs and antibiotics to manage symptoms and prevent secondary infections.",
        "In severe cases, consider the possibility of culling affected animals to prevent further spread and protect the rest of the herd."
      ],
      homeRemedies: [
        "Epsom salt baths for the hooves to relieve pain and swelling.",
        "Garlic and ginger may help to improve immunity and reduce inflammation when added to the feed.",
        "Cabbage leaves or aloe vera can be applied externally to help soothe painful blisters."
      ],
      preventionMeasures: [
        "Strict biosecurity measures to prevent the entry of the virus, including disinfecting vehicles and equipment.",
        "Immediate reporting of any suspected outbreaks to local veterinary authorities.",
        "Implement a vaccination program to prevent severe outbreaks, especially in high-risk regions."
      ],
      whyItSpreads: [
        "Foot and mouth disease spreads rapidly through direct contact, airborne droplets, and contaminated materials. The virus can live for extended periods on equipment, shoes, and clothing, which makes biosecurity measures crucial to control outbreaks."
      ],
      videoUrl: "https://www.youtube.com/watch?v=Jn4zPQfXMyQ"
    }
  }
};



const DiseasePreventions: React.FC = () => {
  const [diseasePreventions, setDiseasePreventions] = useState<string[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [selectedDisease, setSelectedDisease] = useState<string>("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");
  const [hasFMD, setHasFMD] = useState<string>('');
  const [fmdSeverity, setFmdSeverity] = useState<string>('');
  const [hasMastitis, setHasMastitis] = useState<string>('');
  const [mastitisSeverity, setMastitisSeverity] = useState<string>('');
  const [preventionTips, setPreventionTips] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState<string>("");

  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {

      const hasFMDParam = localStorage.getItem('hasFMD') || '';
      const fmdSeverityParam = localStorage.getItem('fmdSeverity') || '';
      const hasMastitisParam = localStorage.getItem('hasMastitis') || '';
      const mastitisSeverityParam = localStorage.getItem('mastitisSeverity') || '';

      setHasFMD(hasFMDParam);
      setFmdSeverity(fmdSeverityParam);
      setHasMastitis(hasMastitisParam);
      setMastitisSeverity(mastitisSeverityParam);
    }
  }, []);

  useEffect(() => {
    if (hasFMD === 'true') {
      setSelectedDisease('FMD');
      setSelectedSeverity(fmdSeverity || 'L');
    } else if (hasMastitis === 'true') {
      setSelectedDisease('MS');
      setSelectedSeverity(mastitisSeverity || 'L');
    } else {
      setSelectedDisease('');
      setSelectedSeverity('');
    }
  }, [hasFMD, fmdSeverity, hasMastitis, mastitisSeverity]);

  useEffect(() => {
    if (selectedDisease && selectedSeverity) {
      const preventionInfo = PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO]?.[selectedSeverity as Severity];
      if (preventionInfo) {
        setPreventionTips(preventionInfo.preventionMeasures);
        setVideoUrl(preventionInfo.videoUrl);
      } else {
        setPreventionTips([]);
        setVideoUrl("");
      }
    }
  }, [selectedDisease, selectedSeverity]);

  useEffect(() => {
    const fetchDiseaseMedicine = async (severity: string) => {
      if (selectedDisease) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-medicine-for-disease/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ disease_name: selectedDisease, disease_severity: severity })
          });

          if (response.ok) {
            const data = await response.json();
            setMedicines(data);
          }
        } catch (e) {
          console.error("Error fetching medicine information: ", e);
        }
      }
    };

    if (selectedSeverity) {
      fetchDiseaseMedicine(selectedSeverity);
    }
  }, [selectedDisease, selectedSeverity]);

  const handleDiseaseChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = event.target.value;
    setSelectedDisease(selected);
    setDiseasePreventions([]);
    setMedicines([]);
  };
  const handleSeverityChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = event.target.value;
    setSelectedSeverity(selected);
    setDiseasePreventions([]);
    setMedicines([]);
  };

  useEffect(() => {
    if (hasFMD === 'true') {
      setSelectedDisease('FMD');
      setSelectedSeverity(fmdSeverity || 'L');
    } else if (hasMastitis === 'true') {
      setSelectedDisease('MS');
      setSelectedSeverity(mastitisSeverity || 'L');
    } else {
      setSelectedDisease('');
      setSelectedSeverity('');
    }
  }, [hasFMD, fmdSeverity, hasMastitis, mastitisSeverity]);



  return (
    <div className="bg-gradient-to-b from-gray-50 to-blue-100 min-h-screen ">

      <div className="flex">
        {/* Sidebar */}
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="flex flex-col w-full">
          <Header pageName="Preventive Health Care" />
          <div className=" mx-5">
            {/* Disease Prevention Form */}
            <motion.div
              className="p-8 bg-white rounded-xl shadow-lg mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <h5 className="text-4xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-500 to-purple-600">
                Select Disease and Severity
              </h5>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                <div>
                  <label className="block text-lg font-medium mb-2">Select Disease:</label>
                  <select
                    className="w-full border border-gray-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedDisease}
                    onChange={handleDiseaseChange}
                  >
                    <option value="" disabled>--Select Disease--</option>
                    {DISEASE_OPTIONS.map((disease) => (
                      <option key={disease.value} value={disease.value}>
                        {disease.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-lg font-medium mb-2">Select Severity:</label>
                  <select
                    className="w-full border border-gray-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedSeverity}
                    onChange={handleSeverityChange}
                  >
                    <option value="" disabled>--Select Severity--</option>
                    {SEVERITY_OPTIONS.map((severity) => (
                      <option key={severity.value} value={severity.value}>
                        {severity.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>

            {/* Disease Information and Cards */}
            {selectedDisease && selectedSeverity && (
              <motion.div
                className="flex flex-row items-center space-x-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {/* First Card - Disease Information */}
                <motion.div
                  className="w-full h-[auto] mx-6 bg-gradient-to-br from-purple-400 to-blue-500 text-white rounded-lg shadow-xl p-6 hover:scale-105 transition-transform flex flex-col space-y-4"
                  whileHover={{ scale: 1.05 }}
                >
                  <h6 className="text-xl font-semibold">
                    {DISEASE_OPTIONS.find((d) => d.value === selectedDisease)?.label} - Severity:{" "}
                    {SEVERITY_OPTIONS.find((s) => s.value === selectedSeverity)?.label}
                  </h6>

                  {/* Display Prevention Information */}
                  <div>
                    <h6 className="text-xl font-semibold mt-4 mb-2 ">Why It Happens:</h6>
                    <ul className="space-y-2 text-sm">
                      {PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO]?.[selectedSeverity as Severity]?.whyItHappens.length > 0
                        ? PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO][selectedSeverity as Severity].whyItHappens.map((reason, index) => (
                          <li key={index} className="text-white">
                            {reason}
                          </li>
                        ))
                        : <li>No causes available.</li>}
                    </ul>
                  </div>

                  <div>
                    <h6 className="text-xl font-semibold mt-4 mb-2">Symptoms:</h6>
                    <ul className="space-y-2 text-sm list-disc pl-4">
                      {PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO]?.[selectedSeverity as Severity]?.symptoms.length > 0
                        ? PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO][selectedSeverity as Severity].symptoms.map((reason, index) => (
                          <li key={index} className="text-white">
                            {reason}
                          </li>
                        ))
                        : <li>No symptoms available.</li>}
                    </ul>

                  </div>

                  <div>
                    <h6 className="text-xl font-semibold mt-4 mb-2">How to Overcome:</h6>
                    <ul className="space-y-2 text-sm">
                      {PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO]?.[selectedSeverity as Severity]?.howToOvercome.length > 0
                        ? PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO][selectedSeverity as Severity].howToOvercome.map((reason, index) => (
                          <li key={index} className="text-white">
                            {reason}
                          </li>
                        ))
                        : <li>No medicated measures available.</li>}
                    </ul>
                  </div>

                  <div>
                    <h6 className="text-xl font-semibold mt-4 mb-2">Prevention Measures:</h6>
                    <ul className="space-y-2 text-sm list-disc pl-4">
                      {PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO]?.[selectedSeverity as Severity]?.preventionMeasures.length > 0
                        ? PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO][selectedSeverity as Severity].preventionMeasures.map((reason, index) => (
                          <li key={index} className="text-white">
                            {reason}
                          </li>
                        ))
                        : <li>No prevention measures available.</li>}
                    </ul>
                  </div>

                  <div>
                    <h6 className="text-xl font-semibold mt-4 mb-2">Why It Spreads:</h6>
                    <ul className="space-y-2 text-sm">
                      {PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO]?.[selectedSeverity as Severity]?.whyItSpreads.length > 0
                        ? PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO][selectedSeverity as Severity].whyItSpreads.map((reason, index) => (
                          <li key={index} className="text-white">
                            {reason}
                          </li>
                        ))
                        : <li>No spread causes available.</li>}
                    </ul>
                  </div>

                  {/* Video Section */}
                  {/* <div className="mt-4">
        <a
          href={PREVENTION_INFO[selectedDisease]?.[selectedSeverity]?.videoUrl}
          className="text-white underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Watch video for more details
        </a>
      </div> */}

                  {/* Video Card */}
                  <motion.div
                    className="bg-white h-auto w-[450px] rounded-lg shadow-xl p-6 hover:scale-105 transition-transform flex justify-center items-center"
                    whileHover={{ scale: 1.05 }}
                  >
                    <ReactPlayer
                      url={PREVENTION_INFO[selectedDisease as keyof typeof PREVENTION_INFO]?.[selectedSeverity as Severity]?.videoUrl}
                      controls
                      width="400px"
                      height="200px"
                      className="rounded-lg"
                    />
                  </motion.div>

                </motion.div>

              </motion.div>
            )}




            {/* Medicines Section  */}
            <div className="mt-8 mb-8">
              <h6 className="text-4xl font-semibold mb-4 text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-500 to-purple-600">
                Medicines
              </h6>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {medicines.length ? (
                  medicines.map((medicine, index) => (
                    <motion.div
                      key={index}
                      className="p-4 bg-white rounded-lg shadow-lg hover:shadow-2xl transform transition duration-300 hover:scale-105"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className="mb-4 flex justify-center">
                        <img
                          src={medicine.medicine_image_url || MedicineImage}
                          alt={medicine.medicine_name}
                          className="w-24 h-24 object-cover rounded-md"
                        />
                      </div>
                      <div>
                        <div className="flex items-start mb-2">
                          <p className="text-sm font-bold mr-1">Medicine Name:</p>
                          <p className="text-sm">{medicine.medicine_name}</p>
                        </div>
                        <div className="flex items-start mb-2">
                          <p className="text-sm font-bold mr-1">Composition:</p>
                          <p className="text-sm">{medicine.medicine_composition}</p>
                        </div>
                        <div className="flex items-start mb-2">
                          <p className="text-sm font-bold mr-1">Dosage:</p>
                          <p className="text-sm">{medicine.in_taking_instructions}</p>
                        </div>
                        <div className="flex items-start mb-2">
                          <p className="text-sm font-bold mr-1">Benefits:</p>
                          <p className="text-sm">{medicine.medicine_benefits}</p>
                        </div>
                        <div className="flex items-start mb-2">
                          <p className="text-sm font-bold mr-1">Description:</p>
                          <p className="text-sm">{medicine.medicine_description}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="flex justify-center items-center w-full col-span-full">
                    <p className="text-lg font-bold text-gray-600">No medicines available.</p>
                  </div>
                )}
              </div>
            </div>


          </div>
        </div>
      </div>

    </div>
  );
};

export default DiseasePreventions;