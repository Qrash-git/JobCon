import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AsideContainer, ProfileContainer, SidebarNav, NavContainer, SidebarLink, SpanText2, Icon, ProfileImg, ProfileImgCon, ProfileNameCon, ProfileName, FormInput, Label, LabelInputCon, LabelInpContent } from './Css.style';
import profile from "../assets/profile1.jpg";

function Sidebar() {
  const navigate = useNavigate();
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [avatar, setAvatar] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const storedFirstname = localStorage.getItem("firstname");
    const storedLastname = localStorage.getItem("lastname");
    const storedAvatar = localStorage.getItem("avatar");
    const storedUserId = localStorage.getItem("userId");
    console.log('Stored userId on mount:', storedUserId);
    console.log('Stored avatar on mount:', storedAvatar);
    if (storedFirstname && storedLastname) {
      setFirstname(storedFirstname);
      setLastname(storedLastname);
    }
    if (storedAvatar) {
      setAvatar(storedAvatar);
    }
    const userId = localStorage.getItem('userId');
    if (userId) {
      fetch(`http://localhost/JobCon/JobCon/src/api/users.php?id=${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(response => response.json())
        .then(data => {
          console.log('Fetch avatar response:', data);
          if (data.success && data.user && data.user.avatar) {
            const avatarUrl = `http://localhost/JobCon/JobCon/src/api/${data.user.avatar}`;
            setAvatar(avatarUrl);
            localStorage.setItem('avatar', avatarUrl);
          } else {
            setAvatar('');
            localStorage.removeItem('avatar');
          }
        })
        .catch(err => {
          console.error('Error fetching avatar:', err);
          setAvatar('');
        });
    }
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const userId = localStorage.getItem('userId');
    console.log('Submitting with userId:', userId);
    if (!userId || isNaN(parseInt(userId))) {
      setError('User not authenticated or invalid userId. Please log in again.');
      return;
    }
    if (!avatarFile) {
      setError('Please select an image to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('userId', userId);
    formData.append('avatar', avatarFile);
    console.log('FormData userId:', formData.get('userId'));

    try {
      const response = await fetch('http://localhost/JobCon/JobCon/src/api/updateUserPP.php', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      console.log('Server response:', data);
      if (data.success) {
        const newAvatar = data.avatar;
        setAvatar(newAvatar);
        localStorage.setItem('avatar', newAvatar);
        setSuccess('Avatar updated successfully!');
        setAvatarFile(null);
      } else {
        setError(data.message || 'Failed to update avatar.');
      }
    } catch (err) {
      setError('Error updating avatar: ' + err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('firstname');
    localStorage.removeItem('lastname');
    localStorage.removeItem('email');
    localStorage.removeItem('avatar');
    setFirstname('');
    setLastname('');
    setAvatar('');
    navigate('/login');
  };

  return (
    <AsideContainer $width="230px">
      <ProfileContainer>
        <ProfileImgCon>
          <ProfileImg src={avatar || profile} alt="Profile"/>
          <form onSubmit={handleSubmit} id="avatar-upload-form">
            <LabelInputCon>
              <LabelInpContent>
                <Label>Upload Profile Picture</Label>
                <FormInput
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handleAvatarChange}
                />
              </LabelInpContent>
            </LabelInputCon>
            {error && <p className="error">{error}</p>}
            {success && <p className="success">{success}</p>}
          </form>
        </ProfileImgCon>
        <ProfileNameCon>
          <ProfileName>{firstname && lastname ? `${firstname} ${lastname}` : "Guest"}</ProfileName>
        </ProfileNameCon>
        <div className="button-container">
          {avatarFile && <button type="submit" form="avatar-upload-form" className="save-button">Save</button>}
          <button className="logout-button" onClick={handleLogout}>Logout</button>
        </div>
      </ProfileContainer>

      <NavContainer>
        <SidebarNav>
          <SidebarLink to="/profile"><Icon className="fa-solid fa-user"></Icon><SpanText2>My Profile</SpanText2></SidebarLink>
          <SidebarLink to="/"><Icon className="fa-solid fa-laptop"></Icon><SpanText2>Jobs</SpanText2></SidebarLink>
          <SidebarLink to="/"><Icon className="fa-solid fa-calendar-days"></Icon><SpanText2>Schedule</SpanText2></SidebarLink>
          <SidebarLink to="/myselection"><Icon className="fa-solid fa-floppy-disk"></Icon><SpanText2>My Selection</SpanText2></SidebarLink>
        </SidebarNav>
      </NavContainer>
    </AsideContainer>
  );
}

export default Sidebar;