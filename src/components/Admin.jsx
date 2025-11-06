import { useState, useEffect } from "react";

function Admin() {
  const [jobPosition, setJobPosition] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [descriptionBullets, setDescriptionBullets] = useState([]);
  const [newDescriptionBullet, setNewDescriptionBullet] = useState("");
  const [requirementsBullets, setRequirementsBullets] = useState([]);
  const [newRequirementBullet, setNewRequirementBullet] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [salary, setSalary] = useState("");
  const [postedDate, setPostedDate] = useState("");
  const [message, setMessage] = useState("");
  const [jobs, setJobs] = useState([]);
  const [editingJobId, setEditingJobId] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const formatRelativeTime = (dateString) => {
    try {
      const posted = new Date(dateString);
      const now = new Date();
      const diffMs = now - posted;
      
      const seconds = Math.floor(diffMs / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);

      if (seconds < 60) return `${seconds} second${seconds === 1 ? '' : 's'} ago`;
      if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
      if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
      if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
      return posted.toLocaleDateString();
    } catch (err) {
      console.error("Error parsing date:", err.message);
      return "Unknown date";
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch("http://localhost/JobCon/JobCon/src/API/getJobs.php");
      if (!res.ok) {
        const text = await res.text();
        console.error(`Fetch error in getJobs: Status ${res.status}, Response:`, text);
        throw new Error(`Failed to fetch jobs: Server returned ${res.status}.`);
      }
      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response from getJobs: Status ${res.status}, Response:", text);
        throw new Error("Invalid server response from getJobs: Expected JSON.");
      }
      const data = await res.json();
      if (!data.success) {
        console.warn("getJobs response indicates failure:", data.message);
        setMessage(data.message || "No jobs found.");
      } else {
        setJobs(data.jobs || []);
        setMessage("");
      }
    } catch (err) {
      console.error("Error fetching jobs:", err.message);
      setMessage(err.message || "Failed to load jobs: Network or server error.");
    }
  };

  const clearForm = () => {
    setJobPosition("");
    setJobDescription("");
    setDescriptionBullets([]);
    setNewDescriptionBullet("");
    setRequirementsBullets([]);
    setNewRequirementBullet("");
    setLocation("");
    setType("");
    setSalary("");
    setPostedDate("");
    setEditingJobId(null);
  };

  const handleAddDescriptionBullet = () => {
    if (newDescriptionBullet.trim()) {
      setDescriptionBullets([...descriptionBullets, newDescriptionBullet.trim()]);
      setNewDescriptionBullet("");
    }
  };

  const handleAddRequirementBullet = () => {
    if (newRequirementBullet.trim()) {
      setRequirementsBullets([...requirementsBullets, newRequirementBullet.trim()]);
      setNewRequirementBullet("");
    }
  };

  const handleRemoveDescriptionBullet = (index) => {
    setDescriptionBullets(descriptionBullets.filter((_, i) => i !== index));
  };

  const handleRemoveRequirementBullet = (index) => {
    setRequirementsBullets(requirementsBullets.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobPosition.trim() || !jobDescription.trim()) {
      setMessage("Please enter both a job position and description.");
      return;
    }

    const formData = new FormData();
    formData.append("jobPosition", jobPosition.trim());
    formData.append("jobDescription", jobDescription.trim());
    formData.append("descriptionBullets", JSON.stringify(descriptionBullets));
    formData.append("requirementsBullets", JSON.stringify(requirementsBullets));
    formData.append("location", location.trim() || "Remote (US-based)");
    formData.append("type", type.trim() || "Full-time · Permanent");
    formData.append("salary", salary.trim() || "$90,000–$110,000/year");
    if (postedDate.trim()) {
      formData.append("postedDate", postedDate.trim());
    }

    const url = editingJobId
      ? "http://localhost/JobCon/JobCon/src/API/updateJob.php"
      : "http://localhost/JobCon/JobCon/src/API/addJob.php";

    if (editingJobId) {
      formData.append("id", editingJobId);
    }

    try {
      const res = await fetch(url, {
        method: "POST",
        body: formData,
      });

      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        const text = await res.text();
        console.error(`Non-JSON or error response from ${editingJobId ? "updateJob" : "addJob"}: Status ${res.status}, Response:`, text);
        setMessage(`Server error in ${editingJobId ? "updateJob" : "addJob"}: Status ${res.status}.`);
        return;
      }

      const data = await res.json();
      setMessage(data.message);
      if (data.success) {
        clearForm();
        fetchJobs();
      }
    } catch (err) {
      console.error(`Error in ${editingJobId ? "updateJob" : "addJob"}:`, err.message);
      setMessage(`Failed to ${editingJobId ? "update" : "add"} job: Network or server error.`);
    }
  };

  const handleEdit = (job) => {
    setJobPosition(job.jobPosition);
    setJobDescription(job.jobDescription);
    setDescriptionBullets(job.descriptionBullets ? JSON.parse(job.descriptionBullets) : []);
    setRequirementsBullets(job.requirementsBullets ? JSON.parse(job.requirementsBullets) : []);
    setLocation(job.location);
    setType(job.type);
    setSalary(job.salary);
    setPostedDate(job.postedDate);
    setEditingJobId(job.id);
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    const formData = new FormData();
    formData.append("id", id);

    try {
      const res = await fetch("http://localhost/JobCon/JobCon/src/API/deleteJob.php", {
        method: "POST",
        body: formData,
      });

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response from deleteJob: Status ${res.status}, Response:", text);
        setMessage("Failed to delete job: Invalid server response.");
        return;
      }

      const data = await res.json();
      setMessage(data.message);
      if (data.success) {
        fetchJobs();
      }
    } catch (err) {
      console.error("Error deleting job:", err.message);
      setMessage("Failed to delete job: Network or server error.");
    }
  };

  const handleCancelEdit = () => {
    clearForm();
    setMessage("");
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-4 border rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">
        {editingJobId ? "Edit Job" : "Add New Job"}
      </h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="job-description" className="block font-medium mb-1">
            Company
          </label>
          <input
            id="job-description"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="description-bullets" className="block font-medium mb-1">
            Description Bullets
          </label>
          <div className="flex gap-2">
            <input
              id="description-bullets"
              type="text"
              value={newDescriptionBullet}
              onChange={(e) => setNewDescriptionBullet(e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="Enter a description bullet"
            />
            <button
              type="button"
              onClick={handleAddDescriptionBullet}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Add
            </button>
          </div>
          {descriptionBullets.length > 0 && (
            <ul className="mt-2 list-disc pl-5">
              {descriptionBullets.map((bullet, index) => (
                <li key={index} className="flex justify-between items-center">
                  {bullet}
                  <button
                    type="button"
                    onClick={() => handleRemoveDescriptionBullet(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mb-4">
          <label htmlFor="requirements-bullets" className="block font-medium mb-1">
            Requirements Bullets
          </label>
          <div className="flex gap-2">
            <input
              id="requirements-bullets"
              type="text"
              value={newRequirementBullet}
              onChange={(e) => setNewRequirementBullet(e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="Enter a requirement bullet"
            />
            <button
              type="button"
              onClick={handleAddRequirementBullet}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Add
            </button>
          </div>
          {requirementsBullets.length > 0 && (
            <ul className="mt-2 list-disc pl-5">
              {requirementsBullets.map((bullet, index) => (
                <li key={index} className="flex justify-between items-center">
                  {bullet}
                  <button
                    type="button"
                    onClick={() => handleRemoveRequirementBullet(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mb-4">
          <label htmlFor="job-position" className="block font-medium mb-1">
            Job Position
          </label>
          <input
            id="job-position"
            type="text"
            value={jobPosition}
            onChange={(e) => setJobPosition(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="location" className="block font-medium mb-1">
            Location
          </label>
          <input
            id="location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="e.g., Remote (US-based)"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="type" className="block font-medium mb-1">
            Type
          </label>
          <input
            id="type"
            type="text"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="e.g., Full-time · Permanent"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="salary" className="block font-medium mb-1">
            Salary
          </label>
          <input
            id="salary"
            type="text"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="e.g., $90,000–$110,000/year"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="posted-date" className="block font-medium mb-1">
            Posted Date (optional)
          </label>
          <input
            id="posted-date"
            type="date"
            value={postedDate}
            onChange={(e) => setPostedDate(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>
        <div className="mb-4 flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
          >
            {editingJobId ? "Update Job" : "Add Job"}
          </button>
          {editingJobId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="flex-1 bg-gray-500 text-white p-2 rounded hover:bg-gray-600"
            >
              Cancel Edit
            </button>
          )}
        </div>
        {message && (
          <div className={`text-center ${message.includes("successfully") ? "text-green-500" : "text-red-500"}`}>
            {message}
          </div>
        )}
      </form>

      <h2 className="text-2xl font-bold mt-8 mb-4">Existing Jobs</h2>
      {jobs.length === 0 ? (
        <p className="text-center text-gray-500">No jobs posted yet.</p>
      ) : (
        <ul className="space-y-4">
          {jobs.map((job) => (
            <li key={job.id} className="p-4 border rounded-lg">
              <h3 className="text-xl font-semibold">{job.jobPosition}</h3>
              <p className="text-gray-600">{job.jobDescription.substring(0, 100)}...</p>
              <p className="text-sm text-gray-500">Posted: {formatRelativeTime(job.postedDate)}</p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => handleEdit(job)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(job.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Admin;