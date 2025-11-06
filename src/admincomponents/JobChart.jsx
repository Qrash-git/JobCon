import { useState, useEffect } from "react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import {
  ChartContainer,
  ChartCard,
  ChartCards,
  UpperChartCon,
  UpperTextCon,
  SpanText,
  DoughContainer,
} from "../components/Css.style";

import AcceptedUsers from "./AcceptedUsers";

// Register only what's needed
ChartJS.register(ArcElement, Tooltip, Legend);

function JobChart() {
  const [jobData, setJobData] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetch("http://localhost/JobCon/JobCon/src/API/homeAdmin.php")
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          const latestSubmissions = processLatestSubmissions(data.users);
          const jobCounts = countApplicantsByJob(latestSubmissions);
          setJobData(jobCounts);
        } else {
          alert("Failed to fetch users");
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching job stats:", error);
        setLoading(false);
      });
  }, []);

  const processLatestSubmissions = (usersArray) => {
    const groupedByUserAndJob = {};

    usersArray.forEach((user, index) => {
      const jobPosition = user.job_position || "No job selected";
      const key = `${user.email}-${jobPosition}`;

      if (!groupedByUserAndJob[key]) {
        groupedByUserAndJob[key] = { ...user, originalIndex: index };
      } else {
        const currentDate = new Date(groupedByUserAndJob[key].created_at);
        const newDate = new Date(user.created_at);

        if (
          !isNaN(newDate) &&
          (newDate > currentDate ||
            (newDate.getTime() === currentDate.getTime() &&
              index > groupedByUserAndJob[key].originalIndex))
        ) {
          groupedByUserAndJob[key] = { ...user, originalIndex: index };
        }
      }
    });

    return Object.values(groupedByUserAndJob).filter(
      (user) => user.filename && !isNaN(new Date(user.created_at).getTime())
    );
  };

  const countApplicantsByJob = (usersArray) => {
    const counts = {};

    usersArray.forEach((user) => {
      const job = user.job_position || "No job selected";
      counts[job] = (counts[job] || 0) + 1;
    });

    return counts;
  };

  const sortedJobEntries = Object.entries(jobData).sort((a, b) => b[1] - a[1]);
  const displayedJobEntries = showAll ? sortedJobEntries : sortedJobEntries.slice(0, 4);
  const totalApplicants = sortedJobEntries.reduce((sum, [, count]) => sum + count, 0);

  return (
    <ChartContainer>
      {/* Doughnut Chart Cards */}
      <ChartCard>
        {displayedJobEntries.map(([job, count]) => {
          const percentage = ((count / totalApplicants) * 100).toFixed(1);

          const doughnutData = {
            labels: ["This Job", "Others"],
            datasets: [
              {
                data: [count, totalApplicants - count],
                backgroundColor: ["#A5D6A7", "#81D4FA"],
                borderWidth: 1,
              },
            ],
          };

          return (
            <ChartCards key={job}>
              <DoughContainer>
                <Doughnut
                  data={doughnutData}
                  options={{
                    cutout: "65%",
                    plugins: { legend: { display: false }, tooltip: { enabled: false } },
                  }}
                />

                <UpperChartCon>
                  <UpperTextCon $width="100px" style={{ fontSize: "1.2rem" }}>
                    <SpanText size="30px" color="#a6acaf" fontWeight="500">{count}</SpanText>
                  </UpperTextCon>
                  <UpperTextCon $width="100px">
                    <SpanText size="18px" color="#a6acaf" fontWeight="500">{percentage}%</SpanText>
                  </UpperTextCon>
                </UpperChartCon>
              </DoughContainer>

              <SpanText size="14px" color="#a6acaf" fontWeight="500">{job}</SpanText>
            </ChartCards>
          );
        })}
       
      </ChartCard>

      {/* Toggle Button */}
      {sortedJobEntries.length > 4 && (
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <button
            onClick={() => setShowAll((prev) => !prev)}
            style={{
              backgroundColor: "#4bc0c0",
              color: "#fff",
              padding: "0.5rem 1rem",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            {showAll ? "Show Less" : "Show All"}
          </button>
        </div>
      )}
       <AcceptedUsers/>
    </ChartContainer>
  );
}

export default JobChart;
