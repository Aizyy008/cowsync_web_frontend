"use client";
import React, { useState, ChangeEvent, FormEvent } from "react";
import contactUs from "../../assets/contactuss.jpg";
import Image from "next/image";
import Logo from "../../assets/cowsyncLogo.png";
import { toast, Toaster } from "react-hot-toast";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@radix-ui/react-popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { z } from "zod";
import { SubmitHandler, useForm } from "react-hook-form";

const FormSchema = z.object({
  dob: z.date({
    // required_error: "A date of birth is required.",  (Zod 3)
    error: "A date of birth is required.",
  }),
});

const CalendarForm: React.FC<{ setSelectedDate: (date: Date) => void }> = ({
  setSelectedDate,
}) => {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  const onSubmit: SubmitHandler<z.infer<typeof FormSchema>> = (data) => {
    toast.success("Form submitted successfully!");
    console.log(data);
  };

  // Get today's date at midnight (00:00)
  const todayAtMidnight = new Date();
  todayAtMidnight.setHours(0, 0, 0, 0); // Set time to midnight

  return (
    <Form {...form}>
      <FormField
        control={form.control}
        name="dob"
        render={({ field }) => (
          <FormItem>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full pl-3 text-left font-normal",
                      !field.value && "text-muted-foreground"
                    )}
                    onClick={() => setSelectedDate(field.value || todayAtMidnight)}
                  >
                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={(date) => {
                    field.onChange(date);
                    setSelectedDate(date || todayAtMidnight);
                  }}
                  disabled={(date) => date < todayAtMidnight}  // Disable past dates
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )}
      />
    </Form>
  );
};

const Appointment: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const value = event.target.value;
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(value)) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        email: "Invalid Gmail address.",
      }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, email: "" }));
    }
    setEmail(value);
  };

  const handleFullNameChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const value = event.target.value;
    if (/^[a-zA-Z\s]{0,35}$/.test(value)) {
      setFullName(value);
      setErrors((prevErrors) => ({ ...prevErrors, fullName: "" }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        fullName: "Only alphabets and spaces are allowed, max 35 characters.",
      }));
    }
  };

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    setMessage(event.target.value);
    if (errors.message) {
      setErrors((prevErrors) => ({ ...prevErrors, message: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Email validation
    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email)) {
      newErrors.email = "Invalid Gmail address.";
    }

    // Full name validation
    if (!fullName) {
      newErrors.fullName = "Full name is required.";
    } else if (!/^[a-zA-Z\s]{0,35}$/.test(fullName)) {
      newErrors.fullName =
        "Only alphabets and spaces are allowed, max 35 characters.";
    }

    // Message validation
    if (!message) {
      newErrors.message = "Message is required.";
    }

    // Date validation
    if (!selectedDate) {
      newErrors.date = "Please select a date for your appointment.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (validateForm()) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/send-query/`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              full_name: fullName,
              email: email,
              message: `${message} I want an appointment on ${format(
                selectedDate!,
                "PPP"
              )}.`,
            }),
          }
        );

        if (response.ok) {
          setFullName("");
          setEmail("");
          setMessage("");
          toast.success("Query sent successfully.");
        } else {
          toast.error("Failed to send query. Please try again later");
        }
      } catch (e) {
        toast.error("Failed to send query. Please check your internet connection");
      }
    }
  };

  return (
    <>
      <div className="flex items-center justify-center h-screen relative">
        {/* Background Image */}
        <div className="absolute top-0 left-0 w-full h-full">
          <Image src={contactUs} alt="login banner" layout="fill" objectFit="cover" />
        </div>

        {/* Form */}
        <div className="z-10 bg-gray-200 bg-opacity-50 rounded-xl p-8 transition duration-500 ease-in-out hover:bg-gray-100 w-2/6">


          <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
              <Image
                src={Logo} // Replace with the path to your image
                alt="Profile"
                width={100} // Set the size you want for the circle image
                height={100}
                className="rounded-full" // Circle and border styling
              />
            </div>
            <h2 className="font-bold text-2xl text-[#002D74] mb-4">Book An Appointment</h2>
            <p className="text-sm font-bold text-[#002D74] ">Fill out the form and select the time and date</p>
            <p className="text-sm font-bold text-[#002D74]  mb-4">
              so that we will offer the best solution for you.
            </p>

            <form  className="flex flex-col gap-4"
              onSubmit={handleSubmit}
              encType="multipart/form-data">
              <input
                className="p-2 rounded-xl border w-full text-gray-800"
                type="text"
                name="fullName"
                placeholder="Your Full Name (e.g,. John Doe)"
                value={fullName}
                onChange={handleFullNameChange}
              />
              {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName}</p>}

              <input
                className="p-2 rounded-xl border w-full text-gray-800"
                type="email"
                name="email"
                placeholder="Your email (e.g,. abc@gmail.com)"
                value={email}
                onChange={handleEmailChange}
              />
              {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}

              <CalendarForm setSelectedDate={setSelectedDate} />

              {errors.date && <p className="text-red-500 text-xs">{errors.date}</p>}

              <textarea
                className="p-2 rounded-xl border w-full text-gray-800"
                name="Message"
                placeholder="Your query"
                rows={4}
                value={message}
                onChange={handleMessageChange}
              />
              {errors.message && <p className="text-red-500 text-xs">{errors.message}</p>}

              <div className="w-full text-center mt-8">
              <button
                className="bg-[#002D74] text-white rounded-xl py-1 hover:bg-blue-700 transition duration-500 ease-in-out w-3/5"
                type="submit"
              >
                  Book Appointment
                </button>
              </div>
            </form>
            <div className="mt-3 text-xs flex justify-center items-center">
          <p className="text-sm text-[#002D74] ">Want to go back?</p>
          <Link href="../Login" className="text-sm text-[#002D74]  transition duration-500 ease-in-out ml-2">
            Login
          </Link>
        </div>
          </div>
        </div>
      </div>
      <Toaster />
    </>
  );
};

export default Appointment;
