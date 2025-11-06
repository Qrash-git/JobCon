import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeaderContainer, LogoContainer, LogoutContainer, Headernav, HeaderLink, Logo, LogoutProfileCon,
          LogOutProfile, LogOutNotifCon, ApplyJobCon, ButtonMain, Bell, LogOutProfileContent, LogOutProfileName,
          Span, LogOutContentCon, Icon, HomeBtnLink, SpanText } from './Css.style';
import profileImg from '../assets/profile1.jpg';
import logo from "../assets/JobCon.jpg";

function Header() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [avatar, setAvatar] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  useEffect(() => {
    const storedFirstname = localStorage.getItem("firstname");
    const storedLastname = localStorage.getItem("lastname");
    const storedEmail = localStorage.getItem("email");
    const storedAvatar = localStorage.getItem("avatar");
    console.log('Stored avatar on mount:', storedAvatar); // Debug
    if (storedFirstname && storedLastname) {
      setFirstname(storedFirstname);
      setLastname(storedLastname);
    }
    if (storedAvatar) {
      setAvatar(storedAvatar);
    }
    setIsLoggedIn(!!storedEmail);
    const userId = localStorage.getItem('userId');
    if (userId) {
      fetch(`http://localhost/JobCon/JobCon/src/api/users.php?id=${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(response => response.json())
        .then(data => {
          console.log('Fetch avatar response:', data); // Debug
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
          console.error('Error fetching avatar:', err); // Debug
          setAvatar('');
        });
    } else {
      console.log('No userId for fetching avatar'); // Debug
    }
  }, []);

  const dropDown = () => {
    if (isLoggedIn) {
      setOpen(!open);
    } else {
      navigate("/login");
    }
  };

  const closeDropDown = () => {
    setOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("firstname");
    localStorage.removeItem("lastname");
    localStorage.removeItem("email");
    localStorage.removeItem("userId");
    localStorage.removeItem("avatar");
    setFirstname('');
    setLastname('');
    setAvatar('');
    setIsLoggedIn(false);
    setTimeout(() => {
      navigate("/login");
    }, 1500);
  };

  const handleClick = () => {
    setIsClicked(true);
    setTimeout(() => {
      navigate("/");
    }, 2000);
  };

  return (
    <>
      <HeaderContainer>
        <LogoContainer>
          <Logo src={logo} alt="JobCon Logo"/>
        </LogoContainer>

        <Headernav>
          <HeaderLink to={"/home"}>Home</HeaderLink>
          <HeaderLink to={"/aboutus"}>About us</HeaderLink>
          <HeaderLink to={"/home"}>Events</HeaderLink>
        </Headernav>

        <LogoutContainer>
          <ApplyJobCon>
            <HeaderLink onClick={handleClick}><ButtonMain>Apply Now</ButtonMain></HeaderLink>
          </ApplyJobCon>

          <LogOutNotifCon>
            <Bell className="fa-regular fa-bell" style={{ pointerEvents: isLoggedIn ? "auto" : "none", opacity: isLoggedIn ? 1 : 0.5 }} />
          </LogOutNotifCon>

          <LogoutProfileCon>
            <LogOutProfile onClick={dropDown} src={avatar || profileImg} alt="Profile"/>
            <LogOutProfileName>
              <SpanText size="14px" color="#2c3d43">{firstname && lastname ? `${firstname} ${lastname}` : "Guest"}</SpanText>
            </LogOutProfileName>
          </LogoutProfileCon>
        </LogoutContainer>
      </HeaderContainer>

      <LogOutProfileContent open={open}>
        <LogoutProfileCon>
          <LogOutContentCon onClick={closeDropDown}>
            <Icon className="fa-solid fa-user"></Icon>
            <Span color="rgb(88, 83, 83)" $marginL="10px">Profile</Span>
          </LogOutContentCon>
          <LogOutContentCon onClick={closeDropDown}>
            <Icon className="fa-solid fa-moon"></Icon>
            <Span color="rgb(88, 83, 83)" $marginL="10px">Dark Mode</Span>
          </LogOutContentCon>
          <LogOutContentCon onClick={closeDropDown}>
            <Icon className="fa-solid fa-user-tie"></Icon>
            <HomeBtnLink to={"/admin"}><Span color="rgb(88, 83, 83)" $marginL="10px">Admin</Span></HomeBtnLink>
          </LogOutContentCon>
          <LogOutContentCon onClick={closeDropDown}>
            <Icon className="fa-solid fa-right-from-bracket"></Icon>
            <HomeBtnLink onClick={handleLogout}><Span color="rgb(88, 83, 83)" $marginL="10px">Logout</Span></HomeBtnLink>
          </LogOutContentCon>
        </LogoutProfileCon>
      </LogOutProfileContent>
    </>
  );
}

export default Header;