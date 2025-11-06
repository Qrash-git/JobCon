import { useState, useEffect } from "react";
import { CompanyContainer, CardContainer, UploadBtn, FileSpan, SubmitCon, FileLabel, SubmitResumeCon, JobPosition, FileCon, DisplayResume } from "./Css.style";
import { JoblistContainer, JoblistContentCon, TextSpan, JobListDesignCon, TextSpanDes } from "./Mainpage.style";

function Dashboard() {
  const [resume, setResume] = useState({});
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState({});
  const [userEmail, setUserEmail] = useState("");
  const [jobPositions, setJobPositions] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    const email = localStorage.getItem("email");
    if (email) {
      setUserEmail(email);
      fetchAllResumes(email);
    }
    fetchJobPositions();
  }, []);

  const formatRelativeTime = (dateString) => {
    try {
      if (!dateString || typeof dateString !== 'string') {
        console.warn("Dashboard - Invalid or empty date string:", dateString);
        return "No date provided";
      }

      let parsedDate;
      if (dateString.includes('T') && dateString.endsWith('Z')) {
        parsedDate = new Date(dateString);
      } else {
        parsedDate = new Date(dateString.replace(' ', 'T') + 'Z');
      }

      if (isNaN(parsedDate.getTime())) {
        throw new Error(`Invalid date format: ${dateString}`);
      }

      const now = new Date();
      const diffMs = now - parsedDate;

      console.log("Dashboard - Raw dateString:", dateString);
      console.log("Dashboard - Parsed date:", parsedDate.toISOString());
      console.log("Dashboard - Current time:", now.toISOString());
      console.log("Dashboard - Time difference (ms):", diffMs);

      if (diffMs <= 0) {
        if (diffMs > -300000) return "just now";
        console.warn(`Future date detected: ${dateString}, Parsed: ${parsedDate.toISOString()}`);
        return "recently posted";
      }

      const seconds = Math.floor(diffMs / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);

      if (seconds < 60) return `${seconds} second${seconds === 1 ? '' : 's'} ago`;
      if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
      if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
      if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;

      return parsedDate.toLocaleDateString();
    } catch (err) {
      console.error("Dashboard - Error parsing date:", err.message, "Date string:", dateString);
      return "Unknown date";
    }
  };

  const fetchJobPositions = async () => {
    try {
      const res = await fetch("http://localhost/JobCon/JobCon/src/API/getJobs.php");
      if (!res.ok) {
        const text = await res.text();
        console.error(`Fetch error: Status ${res.status}, Response:`, text);
        setMessage({ global: `Failed to load job positions: Server returned ${res.status}` });
        return;
      }

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response from getJobs:", text);
        setMessage({ global: "Failed to load job positions: Invalid server response." });
        return;
      }

      const data = await res.json();
      console.log("Fetched job positions:", data);
      if (data.success && Array.isArray(data.jobs)) {
        setJobPositions(data.jobs);
        setMessage({ global: "" });
      } else {
        setMessage({ global: data.message || "No job positions available." });
      }
    } catch (error) {
      console.error("Error fetching job positions:", error.message);
      setMessage({ global: "Failed to load job positions: Network error." });
    }
  };

  const fetchAllResumes = async (email) => {
    try {
      const res = await fetch(`http://localhost/JobCon/JobCon/src/API/getAllResumes.php?email=${encodeURIComponent(email)}`);
      if (!res.ok) {
        const text = await res.text();
        console.error(`Fetch error: Status ${res.status}, Response:`, text);
        setMessage({ global: `Failed to load resumes: Server returned ${res.status}` });
        return;
      }

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response from getAllResumes:", text);
        setMessage({ global: "Failed to load resumes: Invalid server response." });
        return;
      }

      const data = await res.json();
      console.log("Fetched resumes:", data);
      if (data.success && Array.isArray(data.jobs)) {
        const latestJobs = processLatestJobs(data.jobs);
        setJobs(latestJobs);
        setMessage({ global: "" });
      } else {
        setMessage({ global: data.message || "No resumes found." });
      }
    } catch (error) {
      console.error("Error fetching resumes:", error.message);
      setMessage({ global: "Failed to load resumes: Network error." });
    }
  };

  const processLatestJobs = (jobsArray) => {
    const latestByJob = {};
    jobsArray.forEach((job) => {
      const position = job.jobPosition;
      if (!latestByJob[position]) {
        latestByJob[position] = job;
      } else {
        const currentDate = new Date(latestByJob[position].uploadDate);
        const newDate = new Date(job.uploadDate);
        if (newDate > currentDate) {
          latestByJob[position] = job;
        }
      }
    });
    return Object.values(latestByJob);
  };

  const handleFileChange = (position) => (e) => {
    const file = e.target.files[0];
    if (file) {
      setResume((prev) => ({ ...prev, [position]: file }));
      setMessage((prev) => ({ ...prev, [position]: "" }));
    }
  };

  const handleUpload = (position) => async (e) => {
    e.preventDefault();
    if (!resume[position]) {
      setMessage((prev) => ({ ...prev, [position]: "Please select a file." }));
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume[position]);
    formData.append("email", userEmail);
    formData.append("jobPosition", position);

    try {
      const res = await fetch("http://localhost/JobCon/JobCon/src/API/resume.php", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text();
        console.error(`Upload error: Status ${res.status}, Response:`, text);
        setMessage((prev) => ({ ...prev, [position]: `Upload failed: Server returned ${res.status}` }));
        return;
      }

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response from resume:", text);
        setMessage((prev) => ({ ...prev, [position]: "Upload failed: Invalid server response." }));
        return;
      }

      const data = await res.json();
      setMessage((prev) => ({ ...prev, [position]: data.message }));
      if (data.success && data.newJob) {
        setJobs((prevJobs) => {
          const updatedJobs = [...prevJobs, data.newJob];
          return processLatestJobs(updatedJobs);
        });
        setResume((prev) => ({ ...prev, [position]: null }));
        document.getElementById(`file-upload-${jobPositions.findIndex((j) => j.jobPosition === position)}`).value = "";
      }
    } catch (err) {
      console.error("Upload error:", err.message);
      setMessage((prev) => ({ ...prev, [position]: "Upload failed: Network error." }));
    }
  };

  const handleCardClick = (job) => {
    setSelectedJob(job);
  };

  const closeDetails = () => {
    setSelectedJob(null);
  };

  return (
    <div className="max-w-7xl mx-auto mt-8 p-4">
      <CompanyContainer>
        {jobPositions.length > 0 ? (
          jobPositions.map((job, index) => (
            <CardContainer key={job.id} onClick={() => handleCardClick(job)}>
              <JoblistContainer>
                <JoblistContentCon>
                  <TextSpan $size="13px" $weight="500">{job.jobDescription}</TextSpan>
                </JoblistContentCon>
                <JoblistContentCon>
                  <TextSpan $size="15px">
                    {job.jobPosition || (
                      <TextSpan>No description available. Contact admin.</TextSpan>
                    )}
                  </TextSpan>
                </JoblistContentCon>

                
                   
                
              </JoblistContainer>

              <JoblistContainer>
                
                
                 <JoblistContentCon>
                  {job.type && (
                    <JobListDesignCon>
                      <TextSpan $textColor="rgb(9, 79, 120)">{job.type}</TextSpan>
                    </JobListDesignCon>
                  )}
                </JoblistContentCon>
                <JoblistContentCon>
                  {job.salary && (
                    <JobListDesignCon $bgcolor="rgba(73, 232, 110, 0.232)">
                      <TextSpan $textColor="rgb(9, 120, 22)">{job.salary}</TextSpan>
                    </JobListDesignCon>
                  )}
                </JoblistContentCon>
                <JoblistContentCon>
                  <JobListDesignCon>
                  {job.location && (
                    <TextSpan>
                      <i className="fa-solid fa-location-dot"></i> {job.location}
                    </TextSpan>
                  )}
                  </JobListDesignCon>
                </JoblistContentCon>
               
              </JoblistContainer>

              <JoblistContainer>
                <JoblistContentCon>
                  {job.postedDate && (
                    <TextSpan>
                      <TextSpan>Posted:</TextSpan> {formatRelativeTime(job.postedDate)}
                    </TextSpan>
                  )}
                </JoblistContentCon>
                
                 <JoblistContentCon>
                  <div>
                    <input
                      id={`file-upload-${index}`}
                      type="file"
                      accept=".pdf,.doc,.docx,.png,.jpg"
                      onChange={handleFileChange(job.jobPosition)}
                    />
                  </div>
                 
                </JoblistContentCon>

                
             
                <JoblistContentCon>
                  <div>
                    <button onClick={handleUpload(job.jobPosition)}>Submit</button>
                  </div>
                  <div>
                    {message[job.jobPosition] && <span>{message[job.jobPosition]}</span>}
                  </div>
                </JoblistContentCon>
                
              </JoblistContainer>
            </CardContainer>
          ))
        ) : (
          <FileSpan className="col-span-full text-gray-500">No job positions available.</FileSpan>
        )}
        {message.global && (
          <FileSpan className="col-span-full text-red-500 text-center">{message.global}</FileSpan>
        )}
      </CompanyContainer>






      {selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">{selectedJob.jobPosition}</h2>
              <button
                onClick={closeDetails}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Company</h3>
                <p>{selectedJob.jobDescription}</p>
              </div>
              {selectedJob.descriptionBullets && JSON.parse(selectedJob.descriptionBullets).length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold">Description</h3>
                  <ul className="list-disc pl-5">
                    {JSON.parse(selectedJob.descriptionBullets).map((bullet, index) => (
                      <li key={index}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedJob.requirementsBullets && JSON.parse(selectedJob.requirementsBullets).length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold">Requirements</h3>
                  <ul className="list-disc pl-5">
                    {JSON.parse(selectedJob.requirementsBullets).map((bullet, index) => (
                      <li key={index}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold">Details</h3>
                <p><strong>Location:</strong> {selectedJob.location || "Remote (US-based)"}</p>
                <p><strong>Type:</strong> {selectedJob.type || "Full-time · Permanent"}</p>
                <p><strong>Salary:</strong> {selectedJob.salary || "$90,000–$110,000/year"}</p>
                <p><strong>Posted:</strong> {formatRelativeTime(selectedJob.postedDate)}</p>
              </div>
            </div>
            <button
              onClick={closeDetails}
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;