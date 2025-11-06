import { Link } from "react-router-dom";
import styled from "styled-components";

export const AdminContainer = styled.div`
    position: absolute;
    background-color:rgb(24, 34, 53);
    top: 0;
    left: 0;
    right: 0;
    height: 700vh;

`;


export const ChartBar = styled.div`
    box-shadow: 0 2px 5px rgba(163, 161, 161, 0.1) ;
    background-color:rgb(19, 29, 48);
    padding: 10px;
    height: ${props => props.$height || "100%"};
    width: 500px;
    border-radius: 3px;
    margin-right: 10px;
    margin-bottom: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
`;


export const ChartBarContainer = styled.div`
    height: auto;
    max-height: 500px;
    width: 60%;
    overflow-x: auto;
    white-space: nowrap;
    box-shadow: 0 2px 5px rgba(163, 161, 161, 0.1) ;
    cursor: pointer;
  

`;

export const AcceptedJobCon = styled.div`
    display: flex;
    justify-content: space-evenly;
    align-items: start;
    flex-direction: row;
    padding: 10px;
    background-color:rgb(24, 34, 53);
    

    ::-webkit-scrollbar {
    display: none; 


}   
    

`;




export const DoughChartCon = styled.div`
    display: flex;
    justify-content: start;
    align-items: start;
    flex-direction: column;
    height: 500px;


`;

export const  DescriptionCon = styled.div`
    border: 1px solid gray;
    height: ${props => props.$height || "auto"};
    width: 100%;
    display: flex;
    justify-content: ${props => props.$justify || "center"};
    align-items: ${props => props.$align || "center"};
`;


export const DescriptionText = styled.span`
    font-size: ${props => props.$size || "13px"};
    font-weight: ${props => props.$font || "500"};
    font-family: 'Roboto', sans-serif;
    line-height: 1.5;
    text-align: justify ;
    max-width : 100%;
    word-wrap: break-word;
    margin: 3px;

`;

export const DescriptionUl = styled.ul`

    margin: 0;
    display: flex;
    justify-content: start;
    align-items: start;
    flex-direction: column;
`;

export const DescriptionLi = styled.li`

    

`;

//========================Profile page======================================================
export const ProfileContainer = styled.div`
    position: absolute;
    left: 16%;
    top: 89px;
    height: 88vh;
    right: 0;
    border: 2px solid gray;
    padding: 10px;
    display: flex;
    justify-content: space-evenly;
    flex-direction: row;
    align-items: center;

`;

export const ScheduleContainer = styled.div`


`;

export const ProfileContent = styled.div`
    height: 86vh;
    width: ${props => props.$width || "500px"};
    margin: 5px;
    padding:5px;
    box-shadow: 1px 1px 5px gray;


`;



/////AADDDDMIIIINNNNNNNNNNNNNNNNN SCHEEDULEEEE

export const AdminScheduleCon = styled.div`
    height: 100vh;
    left: 289px;
    position: absolute;
    bottom: 60vh;
    width: 141vh;
    padding: 5px;

    ::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */


}  
  

`;

export const AdminCon = styled.div`
    border: 1px solid gray;
    height: auto;
    width: 100%;
    overflow-x: auto;
    white-space: nowrap;
    box-shadow: 0 2px 5px rgba(163, 161, 161, 0.1) ;
    cursor: pointer;

    
    ::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */


}

`;


export const ScheduleInputContainer = styled.div`
    width: 100%;
    height: 50px;
    border: 1px solid white;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 3px;
    

`;

export const ScheduleForm = styled.form`
    display: flex;
    justify-content: space-evenly;
    align-items: center;
    height: 47px;
    width: 100%;
    



`;


export const Select = styled.select`
    padding: 8px 12px;
    border: 1px solid #ccc;
    border-radius: 4px;
    background-color: white;
    font-size: 16px;
    color: #333;

`;

export const Input = styled.input`
    background-color: white;
    padding: 10px 2px;
    border: none;
    border-radius: 3px;


`;


export const UserScheduleCon = styled.div`
    height: auto;
    width: 100%;
    ::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */
    }


`;

export const UserScheduleContainer = styled.div`
    height: 100%;
    width: 100%;
    overflow-x: auto;
    white-space: nowrap;
    cursor: pointer;
    box-shadow: 1px 1px 5px gray;
`;