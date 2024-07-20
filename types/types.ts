// Type definitions
export type Cow = {
  id: string;
  breed: string;
  age?: number | null;
  weight?: number | null;
  dateOfEntry: string;
  image: string;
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
  firstName: string;
  lastName:string;
  role: string;
  email: string;
  phoneNo: Number|null;
  password: string;
  confirmPassword: string;
  age: number | null;
  dateOfRegistration: string;
  gender:string;
  username:string;
  status: boolean;
  image: string;
  location?: string;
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