// Type definitions
export type Cow = {
  cowID: number; // Change from string to number
  breed: string;
  age: number;
  weight: number;
  date_of_entry: string;
  image: File | string | null;
  health_status?: string; // Optional fields
  farm?: number; // Optional fields
};


export type Milk = {
  milkProduction?: number | null;
  dateOfCollection?: string;
};

export type health ={
  healthRate:string | null;
  milkProductionStatus:string | null;
  healthstatus:string | null;
}

export interface Disease {
  name: string;
  details: string;
  medicines: Medicine[];
}

export type CowHealth = Cow & Milk & health

export type User = {
  id: string;
  first_name: string;
  last_name: string;
  role: string;
  email: string;
  contact_no: number | null;
  password?: string;
  confirm_password?: string;
  age?: number | null; // Optional as not in provided model
  gender?: string; // Optional as not in provided model
  date_of_registration: string;
  username: string;
  status?: boolean; // Maps to is_verified
  user_image?: File | string | null; // Optional if not in the model
  place_location?: string; // Maps to place_location
  place_name?: string; // Maps to place_name
  deliveryService?: boolean;
  is_staff?: boolean;
  is_active?: boolean;
  is_verified?:boolean;
  is_superuser?: boolean;
  last_login?: string;
};


export type VetDoctor = {
  id: string;
  fullName: string;
  specialty: string;
  email: string;
  phoneNo: Number|null;
  experience: string;
  gender:string;
  status: boolean;
  image: string;
  city?: string;
  cnic: Number | null;
  location?: string;
  dateOfRegistration: string;
};

export interface AdminInfo {
  fullName?: string;
  firstName?: string;
  lastName?: string;
  gender:string;
  email: string;
  phone: string;
  address: string;
  currentPassword?:string;
  newPassword?: string;
  confirmPassword?: string;
  image?: string | null;
}

export interface FarmOwner {
  farmerID?:number;
  fullName?: string;
  firstName?: string;
  username?:string;
  lastName?: string;
  email: string;
  phone: number;
  gender?:string;
  address?: string;
  currentPassword?:string;
  newPassword?: string;
  confirmPassword?: string;
  image?: string | null;
}

export type Medicine = {
  disease_medicine_for:string;
  medicine_id:string;
  medicine_name: string;
  medicine_composition: string;
  in_taking_instructions: string;
  medicine_image: File | string | null;
  medicine_benefits?: string;
  medicine_description?: string;

};

export type MedicinePayload = Omit<Medicine,"medicine_image" > & {
  medicine_image?: File | null;
}
export type SubscriptionPlan = {
  id: string;
  planName: string;
  planPrice: Number | null;
  duration: Number | null;
  noOfFeatures: Number | null;
  status : boolean;
  description?: string;
  dateOfCreation: string;
};

export interface Farm {
  farmID: number;
  farmer_name: string;
  farm_name: string;
  farm_location: string;
  total_cows: number;
  total_milk_production: number;
  farm_image:string | File | null
}

export type Shop = {
  id: string;
  shopName: string;
  ownerName: string;
  sales: Number | null;
  image: string;
  products:string;
  location?: string;
};

export type CustomButtonProps = {
  title: string;
  containerStyles?: string;
  handleClick?: React.MouseEventHandler<HTMLButtonElement>;
  btnType?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
};

export type ImportCsvButtonProps = {
  handleImport: React.ChangeEventHandler<HTMLInputElement>;
};

export type ExportCsvButtonProps = {
  handleExport: () => void;
};


// Union Type: Either Cow or Milk
export type CowOrMilk = Cow | Milk;

// Intersection Type: Combination of Cow and Milk properties
export type CowWithMilk = Cow & Milk;

export interface FormInputs {
  username: string;
  password: string;
}