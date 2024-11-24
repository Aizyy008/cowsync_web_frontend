import React, { useState, useEffect } from "react";

type BlogFormProps = {
  blog?: {
    srNo: number;
    title: string;
    description: string;
    sections: { heading: string; content: string }[];
    coverImage: File | null;
    date: string;
    isActive: boolean;
  };
  onSave: (blog: any) => void;
  onCancel: () => void;
};

const BlogForm: React.FC<BlogFormProps> = ({ blog, onSave, onCancel }) => {
  const [srNo, setSrNo] = useState(blog?.srNo || Date.now()); // System-generated srNo based on timestamp
  const [title, setTitle] = useState(blog?.title || "");
  const [description, setDescription] = useState(blog?.description || "");
  const [sections, setSections] = useState(
    blog?.sections || [{ heading: "", content: "" }]
  );
  const [coverImage, setCoverImage] = useState<File | null>(
    blog?.coverImage || null
  );
  const [date, setDate] = useState(blog?.date || new Date().toISOString().slice(0, 16)); 
 

  useEffect(() => {
    const now = new Date();
    const formattedDate = now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    setDate(formattedDate); 
  }, []);

  const addSection = () => {
    setSections([...sections, { heading: "", content: "" }]);
  };

  const removeSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const updateSection = (index: number, field: string, value: string) => {
    const updatedSections = sections.map((section, i) =>
      i === index ? { ...section, [field]: value } : section
    );
    setSections(updatedSections);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCoverImage(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
        srNo: Math.floor(Math.random() * 10),
      title,
      description,
      sections,
      coverImage,
      date,
      isActive: blog?.isActive || false,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-4 border mr-5 ml-5 rounded-lg mt-2 mb-5 bg-white">
      
      <div className="flex items-center">
        <label className="mr-5 font-medium">Serial No:</label>
        <span className="w-auto bg-gray-100 border p-2 rounded">{srNo}</span>
      </div>

      {/* Blog Title Input */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Blog Title"
        className="w-full p-2 border rounded"
        required
      />

      {/* Blog Description Input */}
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Short Description"
        className="w-full p-2 border rounded"
        rows={3}
        required
      />

      

      

      {/* Blog Sections */}
      {sections.map((section, index) => (
        <div key={index} className="space-y-2 border p-4 rounded bg-gray-50">
          <input
            type="text"
            value={section.heading}
            onChange={(e) => updateSection(index, "heading", e.target.value)}
            placeholder={`Section Heading ${index + 1}`}
            className="w-full p-2 border rounded"
            required
          />
          <textarea
            value={section.content}
            onChange={(e) => updateSection(index, "content", e.target.value)}
            placeholder={`Section Content ${index + 1}`}
            className="w-full p-2 border rounded"
            rows={4}
            required
          />
          <button
            type="button"
            onClick={() => removeSection(index)}
            className="bg-red-500 text-white px-3 py-1 rounded mt-2"
          >
            Remove Section
          </button>
        </div>
        
      ))}

       {/* Add Section Button */}
       <button
        type="button"
        onClick={addSection}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Add Section
      </button>

      {/* Cover Image Upload */}
      <div>
        <label className="block font-medium mb-2">Cover Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="block w-full p-2 border rounded"
        />
        {coverImage && (
          <p className="text-sm text-green-500 mt-2">
            {coverImage.name} selected
          </p>
        )}
      </div>
      
 {/* Date and Time */}
 <div>
        <label className="block font-medium mb-2">Date and Time</label>
        <input
         type="text"
         value={date}
         readOnly
         className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100"
        />
      </div>


     

      {/* Save and Cancel Buttons */}
      <div className="flex space-x-4 mt-4">
        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Save Blog
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default BlogForm;
