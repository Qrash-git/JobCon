import { Link } from "react-router-dom";
import styled from "styled-components";





export const JoblistContainer = styled.div`
    height: ${props => props.$height || "55px"};
    width: 100%;
    border: 1px solid gray;
    display: flex;
    justify-content: start;
    align-items: center;
    


`;



export const JoblistContentCon = styled.div`
    height: 100%;
    width: 100%;
    border: 1px solid;
    display: flex;
    justify-content: start;
    align-items: center;
    padding-left: 5px;
    
`;



export const TextSpan = styled.span`
    font-family: 'Roboto', sans-serif;
    font-size: ${props => props.$size || "13px"};
    font-weight: ${props => props.$weight || "440"};
    color:${props => props.$textColor || "black"};


`;

export const TextSpanDes = styled.span`
    font-family: 'Roboto', sans-serif;
    letter-spacing: 0.5px;           
    font-size: 13px;                  
    color: #333;                     
    white-space: pre-wrap;           

`;


export const JobListDesignCon = styled.div`
    padding: 5px 15px;
    background-color: ${props => props.$bgcolor || "rgba(73, 190, 232, 0.26)"};
    border-radius: 20px;
    border: 0.5px solid;
`;


