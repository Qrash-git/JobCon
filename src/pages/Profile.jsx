import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { ProfileContainer, ProfileContent } from '../components/Css2.style';
import { FormInput, Label, LabelInputCon, LabelInpContent } from '../components/Css.style';

const UserProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState({
    userId: localStorage.getItem('userId') || '',
    firstname: localStorage.getItem('firstname') || '',
    lastname: localStorage.getItem('lastname') || '',
    email: localStorage.getItem('email') || '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: '',
    emergency_contact: '',
    birth_date: '',
    marital_status: '',
    religion: '',
    education: '',
    family: { mother: '', father: '', siblings: [] },
    bio: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch user data on mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      setError('User not authenticated. Please log in.');
      return;
    }
    try {
      const response = await fetch(`http://localhost/JobCon/JobCon/src/api/users.php?id=${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (data.success) {
        setUserData({
          ...userData,
          userId,
          firstname: data.user.firstname || userData.firstname,
          lastname: data.user.lastname || userData.lastname,
          email: data.user.email || userData.email,
          phone: data.user.pnumber || '',
          address: data.user.address || '',
          emergency_contact: data.user.emergency_contact || '',
          birth_date: data.user.birth_date || '',
          marital_status: data.user.marital_status || '',
          religion: data.user.religion || '',
          education: data.user.education || '',
          family: data.user.family ? JSON.parse(data.user.family) : { mother: '', father: '', siblings: [] },
          bio: data.user.bio || '',
        });
      } else {
        setError('Failed to load user data. Using stored data.');
      }
    } catch (err) {
      setError('Error fetching user data. Using stored data.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('family.')) {
      const field = name.split('.')[1];
      setUserData({
        ...userData,
        family: { ...userData.family, [field]: value },
      });
    } else {
      setUserData({ ...userData, [name]: value });
    }
  };

  const handleSiblingsChange = (e) => {
    const siblings = e.target.value.split(',').map(s => s.trim()).filter(s => s);
    setUserData({
      ...userData,
      family: { ...userData.family, siblings },
    });
  };

  const validateForm = () => {
    if (!userData.firstname || userData.firstname.length < 2) {
      setError('First name must be at least 2 characters.');
      return false;
    }
    if (!userData.lastname || userData.lastname.length < 2) {
      setError('Last name must be at least 2 characters.');
      return false;
    }
    if (!userData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
      setError('Invalid email format.');
      return false;
    }
    if (!userData.phone) {
      setError('Phone number is required.');
      return false;
    }
    if (userData.password && userData.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return false;
    }
    if (userData.password && userData.password !== userData.confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }
    if (userData.birth_date && !/^\d{4}-\d{2}-\d{2}$/.test(userData.birth_date)) {
      setError('Invalid birth date format (YYYY-MM-DD).');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!validateForm()) return;

    try {
      const response = await fetch('http://localhost/JobCon/JobCon/src/api/updateUser.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      const data = await response.json();
      if (data.success) {
        localStorage.setItem('firstname', userData.firstname);
        localStorage.setItem('lastname', userData.lastname);
        localStorage.setItem('email', userData.email);
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
      } else {
        setError(data.message || 'Failed to update profile.');
      }
    } catch (err) {
      setError('Error updating profile.');
    }
  };

  return (
    <ProfileContent $width="650px">
      <h2>User Profile</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}
      {isEditing ? (
        <form onSubmit={handleSubmit}>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>First Name</Label>
              <FormInput
                width="310px"
                type="text"
                name="firstname"
                value={userData.firstname}
                onChange={handleInputChange}
                required
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Last Name</Label>
              <FormInput
                width="310px"
                type="text"
                name="lastname"
                value={userData.lastname}
                onChange={handleInputChange}
                required
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Email</Label>
              <FormInput
                width="310px"
                type="email"
                name="email"
                value={userData.email}
                onChange={handleInputChange}
                required
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Phone Number</Label>
              <FormInput
                width="310px"
                type="tel"
                name="phone"
                value={userData.phone}
                onChange={handleInputChange}
                required
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Address</Label>
              <FormInput
                width="310px"
                type="text"
                name="address"
                value={userData.address}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Emergency Contact</Label>
              <FormInput
                width="310px"
                type="text"
                name="emergency_contact"
                value={userData.emergency_contact}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Birth Date</Label>
              <FormInput
                width="310px"
                type="date"
                name="birth_date"
                value={userData.birth_date}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Marital Status</Label>
              <FormInput
                as="select"
                width="310px"
                name="marital_status"
                value={userData.marital_status}
                onChange={handleInputChange}
              >
                <option value="">Select</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </FormInput>
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Religion</Label>
              <FormInput
                width="310px"
                type="text"
                name="religion"
                value={userData.religion}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Education</Label>
              <FormInput
                width="310px"
                type="text"
                name="education"
                value={userData.education}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Mother’s Name</Label>
              <FormInput
                width="310px"
                type="text"
                name="family.mother"
                value={userData.family.mother}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Father’s Name</Label>
              <FormInput
                width="310px"
                type="text"
                name="family.father"
                value={userData.family.father}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Siblings (comma-separated)</Label>
              <FormInput
                width="310px"
                type="text"
                name="siblings"
                value={userData.family.siblings.join(', ')}
                onChange={handleSiblingsChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Bio</Label>
              <FormInput
                as="textarea"
                width="310px"
                name="bio"
                value={userData.bio}
                onChange={handleInputChange}
                maxLength="200"
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>New Password</Label>
              <FormInput
                width="310px"
                type="password"
                name="password"
                value={userData.password}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <LabelInputCon $justify="center">
            <LabelInpContent $width="320px" $border="none">
              <Label>Confirm Password</Label>
              <FormInput
                width="310px"
                type="password"
                name="confirmPassword"
                value={userData.confirmPassword}
                onChange={handleInputChange}
              />
            </LabelInpContent>
          </LabelInputCon>
          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
        </form>
      ) : (
        <div>
          <p><strong>First Name:</strong> {userData.firstname || 'Not set'}</p>
          <p><strong>Last Name:</strong> {userData.lastname || 'Not set'}</p>
          <p><strong>Email:</strong> {userData.email || 'Not set'}</p>
          <p><strong>Phone:</strong> {userData.phone || 'Not set'}</p>
          <p><strong>Address:</strong> {userData.address || 'Not set'}</p>
          <p><strong>Emergency Contact:</strong> {userData.emergency_contact || 'Not set'}</p>
          <p><strong>Birth Date:</strong> {userData.birth_date || 'Not set'}</p>
          <p><strong>Marital Status:</strong> {userData.marital_status || 'Not set'}</p>
          <p><strong>Religion:</strong> {userData.religion || 'Not set'}</p>
          <p><strong>Education:</strong> {userData.education || 'Not set'}</p>
          <p><strong>Mother:</strong> {userData.family.mother || 'Not set'}</p>
          <p><strong>Father:</strong> {userData.family.father || 'Not set'}</p>
          <p><strong>Siblings:</strong> {userData.family.siblings.length > 0 ? userData.family.siblings.join(', ') : 'Not set'}</p>
          <p><strong>Bio:</strong> {userData.bio || 'Not set'}</p>
          <button onClick={() => setIsEditing(true)}>Edit Profile</button>
        </div>
      )}
    </ProfileContent>
  );
};

export default function Profile() {
  return (
    <>
      <Sidebar />
      <Header />
      <ProfileContainer>
        <UserProfile />
        <ProfileContent>
          
        </ProfileContent>
      </ProfileContainer>
    </>
  );
}