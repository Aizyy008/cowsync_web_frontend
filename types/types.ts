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
  cow_image_url: string; // Optional fields
};


export type Milk = {
  milkID:number; // Change from string to number
  milk_amount:number | null; // Change from string to number
  milk_amount_unit:string; 
  date_of_collection:string;
};


// Union Type: Either Cow or Milk
export type CowOrMilk = Cow | Milk;

// Intersection Type: Combination of Cow and Milk properties
export type CowWithMilk = Cow & Milk;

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
  status_active_block?:string;
  user_image_url?:string;
  is_blocked?:boolean;
};


export type VetDoctor = {
  veterinarianID: number; // AutoField matches number type
  first_name: string; // CharField with max_length=100
  last_name: string; // CharField with max_length=100
  email: string; // EmailField with max_length=100
  contact_number: number; // IntegerField
  speciality: string; // CharField with max_length=1000
  veterinarian_address: string; // CharField with max_length=1000
  appointment_fees: number; // IntegerField
  availability_timing?: string | null; // TextField (nullable)
  veterinarian_image: File | string | null; // FileField with max_length=500
  clinic_name: string; // CharField with max_length=255
  veterinary_image_url?:string;
};

export interface Query{
  queryID:number;
  user_fullName:string;
  query_mail:string;
  message:string;
  query_status:string;
}
export interface AdminInfo {
  fullName?: string;
  firstName?: string;
  lastName?: string;
  gender?:string;
  username?:string;
  email: string;
  phone: string;
  address?: string;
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
  phone: string | number;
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
  medicine_image_url?:string;
};

export type MedicinePayload = Omit<Medicine,"medicine_image" > & {
  medicine_image?: File | null;
}
export type SubscriptionPlan = {
  subscriptionID: string; // Assuming the subscriptionID will be used as the id
  subscription_plan_name: string;
  subscription_plan_price: number | null;
  subscription_plan_duration: 'M' | 'Y' | string; // Monthly or Yearly
  subscription_plan_status: 'A' | 'I' | 'R'  | string; // Active, Inactive, Expired
  iot_device: number; // Array of IoT device IDs
  sensor_working:string;
};


export interface Farm {
  farmID: number;
  farmer_name: string;
  farm_name: string;
  farm_location: string;
  total_cows: number;
  total_milk_production: number;
  farm_image?:string | File | null;
  farm_image_url?:string;
  lat?: number; 
  lng?: number; 
  farmer?:number;
}



export type Shop = {
  shopID: number;
  average_ratings: number;
  total_sales: number;
  total_purchases: number;
  shop_owner_name: string;
  product_names: string;
  shop_name: string;
  shop_location: string;
  shop_status: string;
  shopOwner?: number; // Assuming this is the ID of the shop owner
  shop_image: string | File | null;
  shop_image_url?:string;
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

//Geofencing


export interface Geofence {
  geofenceID: number;
  geofence_name: string;
  geofence_latitude: number;
  geofence_longitude: number;
  geofence_area: number;
  geofence_length: number;
  created_at: string;
  updated_at: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MapInfo {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export interface GeoMapResponse {
  color: string;
  coordinates: Coordinates[];
}

export interface MapProps {
  apiKey: string;
  center: Coordinates;
  paths?: Coordinates[];
  point: (paths: Coordinates[]) => void;
  color: string;
  setColor: (color: string) => void;
}

export interface EditMapProps {
  apiKey: string;
  paths: Coordinates[];
  point: Coordinates[];
  center: Coordinates;
  setPoint: (points: Coordinates[]) => void;
  close: () => void;
  id: number;
  color: string;
  setColor: (color: string) => void;
}

export interface ViewMapProps {
  points: Coordinates[];
  setModalView: (view: boolean) => void;
  color: string;
  latitude: number;
  longitude: number;
}

export interface Map1Props {
  id: number;
  name: string;
  index: number;
  map: MapInfo;
}


export interface FormInputs {
  username: string;
  password: string;
};


export type Blog = {
  sr_no: number;
  title: string;
  description: string;
  sections: { heading: string; content: string }[];
  cover_image: File | string | null;
  cover_image_url:string | null;
  date: string;
  is_active: boolean;
};