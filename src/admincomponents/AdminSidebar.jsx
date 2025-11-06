import React from 'react'
import { useEffect, useState } from 'react'
import { ProfileContainer, AsideContainer, SidebarNav , NavContainer ,SidebarLink ,SpanText2, Icon
    ,ProfileImg, ProfileImgCon, ProfileNameCon, ProfileName 
} from '../components/Css.style'

import profile from "../assets/profile1.jpg"


function AdminSidebar() {


  return (
    <>
        <AsideContainer $left="none" $right="none" $backcolor="rgb(19, 29, 48)" $top="0px" $width="230px">

            <ProfileContainer>
                <ProfileImgCon>
                
                    <ProfileImg src={profile} alt="profile" /> 
                    
                </ProfileImgCon>  

                <ProfileNameCon>
                    <ProfileName>Admin</ProfileName>
                </ProfileNameCon>
            
            </ProfileContainer>

            <NavContainer>

                <SidebarNav>
                    <SidebarLink  to={"/applicants"}> <Icon className="fa-solid fa-user"></Icon><SpanText2>Applicants</SpanText2></SidebarLink>
                    <SidebarLink to={"/"}><Icon className="fa-solid fa-laptop"></Icon><SpanText2>Jobs</SpanText2> </SidebarLink>
                    <SidebarLink to={"/"}><Icon className="fa-solid fa-calendar-days"></Icon><SpanText2>Schedule</SpanText2></SidebarLink>
                    <SidebarLink to={"/myselection"}> <Icon className="fa-solid fa-floppy-disk"></Icon><SpanText2>My Selection</SpanText2></SidebarLink>
        
                </SidebarNav>

            </NavContainer>
        </AsideContainer>
    </>
  )
}

export default AdminSidebar