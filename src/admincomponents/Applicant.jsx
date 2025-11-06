import { useState, useEffect } from "react";
import Tesseract from 'tesseract.js';
import { Table, Thead, TrCell, ThCell, Tbody, TdCell, UploadImage1, TableContainer, TableBtn } from "../components/Css.style";

function Applicant() {
  const [users, setUsers] = useState([]);
  const [extractedTexts, setExtractedTexts] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isLoading, setIsLoading] = useState({}); // Track loading state per user

  useEffect(() => {
    fetch("http://localhost/JobCon/JobCon/src/API/homeAdmin.php")
      .then((response) => response.json())
      .then((data) => {
        console.log("Raw API Response:", data);
        if (data.success) {
          const latestSubmissions = processLatestSubmissions(data.users);
          console.log("Processed Users (Latest Only):", latestSubmissions);
          setUsers(latestSubmissions);
        } else {
          alert("Failed to fetch users");
        }
      })
      .catch((error) => console.error("Error fetching users:", error));
  }, []);

  const handleStatusChange = async (userId, status) => {
    try {
      const response = await fetch(
        "http://localhost/JobCon/JobCon/src/API/updateStatus.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            status,
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === userId ? { ...user, status } : user
          )
        );
        alert(`User ${status} successfully!`);
      } else {
        alert(`Failed to ${status} user: ${data.message}`);
      }
    } catch (error) {
      console.error(`Error ${status}ing user:`, error);
      alert(`Error ${status}ing user`);
    }
  };

  const processLatestSubmissions = (usersArray) => {
    const groupedByUserAndJob = {};

    usersArray.forEach((user, index) => {
      const jobPosition = user.job_position || "No job selected";
      const key = `${user.email}-${jobPosition}`;

      if (!groupedByUserAndJob[key]) {
        groupedByUserAndJob[key] = { ...user, originalIndex: index };
        console.log(`Initial submission for ${user.email} - ${jobPosition}: ${user.created_at} (index: ${index})`);
      } else {
        const currentDate = new Date(groupedByUserAndJob[key].created_at);
        const newDate = new Date(user.created_at);

        if (isNaN(currentDate.getTime()) || isNaN(newDate.getTime())) {
          console.error(`Invalid date for key ${key}: Current: ${groupedByUserAndJob[key].created_at}, New: ${user.created_at}`);
          return;
        }

        if (newDate > currentDate) {
          groupedByUserAndJob[key] = { ...user, originalIndex: index };
          console.log(`Updated to newer submission for ${user.email} - ${jobPosition}: ${user.created_at} (index: ${index})`);
        } else if (newDate.getTime() === currentDate.getTime()) {
          if (index > groupedByUserAndJob[key].originalIndex) {
            groupedByUserAndJob[key] = { ...user, originalIndex: index };
            console.log(`Replaced identical timestamp submission for ${user.email} - ${jobPosition}: ${user.created_at} (new index: ${index})`);
          }
        }
      }
    });

    const filteredUsers = Object.values(groupedByUserAndJob).filter(
      (user) => user.filename && !isNaN(new Date(user.created_at).getTime())
    );

    console.log("Filtered Users (Latest Only):", filteredUsers);
    return filteredUsers;
  };

  const preprocessImage = async (url) => {
    try {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.src = url;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = Math.min(img.width, 800);
      canvas.height = (img.height * canvas.width) / img.width;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'grayscale(100%)';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg');
    } catch (error) {
      throw new Error(`Image preprocessing failed: ${error.message}`);
    }
  };

  const parseResumeText = (text) => {
    const sections = {
      skills: [],
      experience: [],
      education: [],
      other: [],
    };
    
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    let currentSection = 'other';
    
    lines.forEach(line => {
      if (/^(skills|technical skills|key skills)/i.test(line)) {
        currentSection = 'skills';
      } else if (/^(work experience|experience|professional experience)/i.test(line)) {
        currentSection = 'experience';
      } else if (/^(education|academic background)/i.test(line)) {
        currentSection = 'education';
      } else if (line && currentSection !== 'other') {
        sections[currentSection].push(line);
      } else if (line) {
        sections.other.push(line);
      }
    });

    return sections;
  };

  const extractTextFromResume = async (user) => {
    const userId = user.id;
    const url = `http://localhost/JobCon/JobCon/src/API/uploads/${user.filename}`;
    console.log('Fetching file from:', url);

    if (!user.filename.match(/\.(jpg|jpeg|png|pdf)$/i)) {
      setExtractedTexts((prev) => ({ ...prev, [userId]: 'Unsupported file format (use JPG, PNG, or PDF)' }));
      return;
    }

    setIsLoading((prev) => ({ ...prev, [userId]: true }));
    setExtractedTexts((prev) => ({ ...prev, [userId]: 'Processing...' }));
    try {
      const response = await fetch(url, { method: 'HEAD' });
      if (!response.ok) {
        throw new Error(`Failed to access file: ${response.status} ${response.statusText}`);
      }

      const preprocessedUrl = await preprocessImage(url);
      const { data: { text } } = await Tesseract.recognize(
        preprocessedUrl,
        'eng',
        {
          logger: (m) => console.log('Tesseract Progress:', m),
        }
      );
      const parsedData = parseResumeText(text);
      setExtractedTexts((prev) => ({ ...prev, [userId]: parsedData }));
      setSelectedUserId(userId);
      setModalOpen(true);
    } catch (error) {
      console.error('OCR Error Details:', error, error.stack);
      setExtractedTexts((prev) => ({
        ...prev,
        [userId]: `Error extracting text: ${error.message || 'Unknown error occurred'}`
      }));
    } finally {
      setIsLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedUserId(null);
  };

  return (
    <TableContainer>
      <Table>
        <Thead>
          <TrCell>
            <ThCell>First Name</ThCell>
            <ThCell>Last Name</ThCell>
            <ThCell>Email</ThCell>
            <ThCell>Phone Number</ThCell>
            <ThCell>Job Picked</ThCell>
            <ThCell>Date & Time</ThCell>
            <ThCell>Resume</ThCell>
            <ThCell>Status</ThCell>
            <ThCell>Actions</ThCell>
            <ThCell>Extracted Text</ThCell>
          </TrCell>
        </Thead>
        <Tbody>
          {users.length > 0 ? (
            users.map((user, index) => (
              <TrCell key={index}>
                <TdCell>{user.firstname}</TdCell>
                <TdCell>{user.lastname}</TdCell>
                <TdCell>{user.email}</TdCell>
                <TdCell>{user.pnumber}</TdCell>
                <TdCell>{user.job_position}</TdCell>
                <TdCell>{new Date(user.created_at).toLocaleString()}</TdCell>
                <TdCell>
                  {user.filename.endsWith(".pdf") ? (
                    <a
                      href={`http://localhost/JobCon/JobCon/src/API/uploads/${user.filename}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View PDF
                    </a>
                  ) : (
                    <a
                      href={`http://localhost/JobCon/JobCon/src/API/uploads/${user.filename}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <UploadImage1
                        src={`http://localhost/JobCon/JobCon/src/API/uploads/${user.filename}`}
                        alt="Resume"
                        width="100"
                      />
                    </a>
                  )}
                </TdCell>
                <TdCell>{user.status || "Pending"}</TdCell>
                <TdCell>
                  {user.status !== "accepted" && user.status !== "rejected" && (
                    <>
                      <TableBtn
                        onClick={() => handleStatusChange(user.id, "accepted")}
                        style={{ marginRight: "5px" }}
                      >
                        Accept
                      </TableBtn>
                      <TableBtn
                        onClick={() => handleStatusChange(user.id, "rejected")}
                      >
                        Reject
                      </TableBtn>
                    </>
                  )}
                </TdCell>
                <TdCell>
                  {extractedTexts[user.id] === 'Processing...' ? (
                    <span>Processing...</span>
                  ) : extractedTexts[user.id] && typeof extractedTexts[user.id] === 'string' ? (
                    <span>{extractedTexts[user.id]}</span>
                  ) : (
                    <TableBtn
                      onClick={() => extractTextFromResume(user)}
                      disabled={isLoading[user.id]}
                    >
                      {isLoading[user.id] ? 'Processing...' : 'Extract Text'}
                    </TableBtn>
                  )}
                </TdCell>
              </TrCell>
            ))
          ) : (
            <TrCell>
              <TdCell colSpan="10">No users found</TdCell>
            </TrCell>
          )}
        </Tbody>
      </Table>

      {modalOpen && selectedUserId && extractedTexts[selectedUserId] && typeof extractedTexts[selectedUserId] === 'object' && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            width: '500px',
            maxHeight: '80vh',
            overflowY: 'auto',
            position: 'relative',
          }}>
            <h2 style={{ margin: '0 0 20px', textAlign: 'center' }}>Resume Details</h2>
            <form style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Skills</label>
                {extractedTexts[selectedUserId].skills.length > 0 ? (
                  extractedTexts[selectedUserId].skills.map((skill, index) => (
                    <input
                      key={index}
                      type="text"
                      value={skill}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        marginBottom: '5px',
                      }}
                    />
                  ))
                ) : (
                  <input
                    type="text"
                    value="No skills found"
                    readOnly
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                    }}
                  />
                )}
              </div>
              <div>
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Experience</label>
                {extractedTexts[selectedUserId].experience.length > 0 ? (
                  extractedTexts[selectedUserId].experience.map((exp, index) => (
                    <input
                      key={index}
                      type="text"
                      value={exp}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        marginBottom: '5px',
                      }}
                    />
                  ))
                ) : (
                  <input
                    type="text"
                    value="No experience found"
                    readOnly
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                    }}
                  />
                )}
              </div>
              <div>
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Education</label>
                {extractedTexts[selectedUserId].education.length > 0 ? (
                  extractedTexts[selectedUserId].education.map((edu, index) => (
                    <input
                      key={index}
                      type="text"
                      value={edu}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        marginBottom: '5px',
                      }}
                    />
                  ))
                ) : (
                  <input
                    type="text"
                    value="No education found"
                    readOnly
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                    }}
                  />
                )}
              </div>
              <div>
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Other</label>
                {extractedTexts[selectedUserId].other.length > 0 ? (
                  extractedTexts[selectedUserId].other.map((item, index) => (
                    <input
                      key={index}
                      type="text"
                      value={item}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        marginBottom: '5px',
                      }}
                    />
                  ))
                ) : (
                  <input
                    type="text"
                    value="No additional information found"
                    readOnly
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                    }}
                  />
                )}
              </div>
            </form>
            <TableBtn
              onClick={closeModal}
              style={{
                marginTop: '20px',
                width: '100%',
                padding: '10px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Close
            </TableBtn>
          </div>
        </div>
      )}
    </TableContainer>
  );
}

export default Applicant;