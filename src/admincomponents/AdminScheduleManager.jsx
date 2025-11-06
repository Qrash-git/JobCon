import { useState, useEffect } from "react";
import { AdminCon } from "../components/Css2.style";
import { Table, Thead, TrCell, ThCell, TdCell, Tbody } from "../components/Css.style";
import { TableBtn, SpanText } from "../components/Css.style";
import { ScheduleInputContainer, ScheduleForm, Select, Input } from "../components/Css2.style";

function AdminScheduleManager() {
  const [users, setUsers] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [day, setDay] = useState("");
  const [period, setPeriod] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(""); // Added for search bar
  const [editScheduleId, setEditScheduleId] = useState(null); // Added for edit functionality

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const periods = ["Morning", "Afternoon"];

  const formatTimeTo12Hour = (time) => {
    if (!time) return "";
    const [hours, minutes] = time.split(":");
    let hour = parseInt(hours, 10);
    const period = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minutes} ${period}`;
  };

  const fetchUsers = async (retries = 3, delay = 1000) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch("http://localhost/JobCon/JobCon/src/api/users.php");
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Users API error response:", errorText);
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        console.log("Users data:", data);
        if (data.success) {
          const sortedUsers = (data.users || []).map(user => ({
            ...user,
            id: Number(user.id),
          })).sort((a, b) => `${a.firstname} ${a.lastname}`.localeCompare(`${b.firstname} ${b.lastname}`));
          setUsers(sortedUsers);
          console.log("Sorted users:", sortedUsers);
          return true;
        } else {
          setError("Failed to fetch users: " + (data.error || "No users found"));
          setUsers([]);
        }
      } catch (error) {
        console.error(`Fetch users attempt ${i + 1} failed:`, error);
        if (i < retries - 1) await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    setError("Error fetching users after retries: Please check the server");
    setUsers([]);
    return false;
  };

  const fetchSchedules = async (retries = 3, delay = 1000) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch("http://localhost/JobCon/JobCon/src/api/schedules.php");
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Schedules API error response:", errorText);
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        console.log("Schedules data:", data);
        if (data.success) {
          setSchedules((data.schedules || []).map(schedule => ({
            ...schedule,
            userId: Number(schedule.userId),
          })));
          console.log("Schedules:", data.schedules || []);
          return true;
        } else {
          setError("Failed to fetch schedules: " + (data.error || "No schedules found"));
          setSchedules([]);
        }
      } catch (error) {
        console.error(`Fetch schedules attempt ${i + 1} failed:`, error);
        if (i < retries - 1) await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    setError("Error fetching schedules after retries: Please check the server");
    setSchedules([]);
    return false;
  };

  useEffect(() => {
    setIsLoading(true);
    fetchUsers().then((success) => {
      if (success) {
        fetchSchedules().then(() => setIsLoading(false));
      } else {
        setIsLoading(false);
      }
    });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedUser || !day || !period || !startTime || !endTime) {
      setError("All fields are required");
      return;
    }

    const start = new Date(`1970-01-01T${startTime}:00`);
    const end = new Date(`1970-01-01T${endTime}:00`);
    const morningStart = new Date("1970-01-01T00:00:00");
    const morningEnd = new Date("1970-01-01T12:00:00");
    const afternoonStart = new Date("1970-01-01T12:00:00");
    const afternoonEnd = new Date("1970-01-01T23:59:59");

    if (period === "Morning") {
      if (start < morningStart || start > morningEnd || end < morningStart || end > morningEnd || end <= start) {
        setError("Morning times must be between 00:00 and 12:00, and end time must be after start time");
        return;
      }
    } else if (period === "Afternoon") {
      if (start < afternoonStart || start > afternoonEnd || end < afternoonStart || end > afternoonEnd || end <= start) {
        setError("Afternoon times must be between 12:00 and 23:59, and end time must be after start time");
        return;
      }
    }

    const newSchedule = {
      userId: Number(selectedUser),
      day,
      period,
      start_time: startTime,
      end_time: endTime,
    };

    const url = editScheduleId
      ? `http://localhost/JobCon/JobCon/src/api/schedules.php?id=${editScheduleId}`
      : "http://localhost/JobCon/JobCon/src/api/schedules.php";
    const method = editScheduleId ? "PUT" : "POST";

    fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSchedule),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (data.success) {
          if (editScheduleId) {
            setSchedules(
              schedules.map((schedule) =>
                schedule.id === editScheduleId
                  ? { ...newSchedule, id: editScheduleId, userId: Number(newSchedule.userId) }
                  : schedule
              )
            );
          } else {
            setSchedules([...schedules, { ...newSchedule, id: data.id, userId: Number(newSchedule.userId) }]);
          }
          setSelectedUser("");
          setDay("");
          setPeriod("");
          setStartTime("");
          setEndTime("");
          setEditScheduleId(null);
          setError("");
        } else {
          setError("Failed to " + (editScheduleId ? "update" : "create") + " schedule: " + (data.error || "Unknown error"));
        }
      })
      .catch((error) => {
        setError("Error " + (editScheduleId ? "updating" : "creating") + " schedule: " + error.message);
        console.error("Error:", error);
      });
  };

  const handleDelete = (scheduleId) => {
    fetch(`http://localhost/JobCon/JobCon/src/api/schedules.php?id=${scheduleId}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (data.success) {
          setSchedules(schedules.filter((schedule) => schedule.id !== scheduleId));
          if (editScheduleId === scheduleId) {
            setSelectedUser("");
            setDay("");
            setPeriod("");
            setStartTime("");
            setEndTime("");
            setEditScheduleId(null);
          }
        } else {
          setError("Failed to delete schedule: " + (data.error || "Unknown error"));
        }
      })
      .catch((error) => {
        setError("Error deleting schedule: " + error.message);
        console.error("Error deleting schedule:", error);
      });
  };

  // Added for edit functionality
  const handleEdit = (schedule) => {
    setEditScheduleId(schedule.id);
    setSelectedUser(schedule.userId.toString());
    setDay(schedule.day);
    setPeriod(schedule.period);
    setStartTime(schedule.start_time);
    setEndTime(schedule.end_time);
    setError("");
  };

  // Filter schedules based on search query
  const filteredSchedules = searchQuery
    ? schedules.filter((schedule) => {
        const user = users.find((u) => u.id === Number(schedule.userId) || u.id.toString() === schedule.userId);
        if (!user) return false;
        const fullName = `${user.firstname} ${user.lastname}`.toLowerCase();
        const email = user.email.toLowerCase();
        const query = searchQuery.toLowerCase();
        return fullName.includes(query) || email.includes(query);
      })
    : schedules;

  return (
    <AdminCon>
      <SpanText size="23px" color="#d6dadc" fontWeight="700">Admin Schedule Manager</SpanText>
      {error && <p>{error}</p>}
      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <>
          <ScheduleInputContainer>
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
            />
            <ScheduleForm onSubmit={handleSubmit}>
              <Select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
                <option value="">Select User</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.firstname} {user.lastname} ({user.email})
                  </option>
                ))}
              </Select>
              <Select value={day} onChange={(e) => setDay(e.target.value)}>
                <option value="">Select Day</option>
                {days.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
              <Select
                value={period}
                onChange={(e) => {
                  setPeriod(e.target.value);
                  setStartTime("");
                  setEndTime("");
                }}
              >
                <option value="">Select Period</option>
                {periods.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                min={period === "Morning" ? "00:00" : "12:00"}
                max={period === "Morning" ? "12:00" : "23:59"}
                placeholder="Start Time (24-hour)"
                disabled={!period}
              />
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                min={period === "Morning" ? "00:00" : "12:00"}
                max={period === "Morning" ? "12:00" : "23:59"}
                placeholder="End Time (24-hour)"
                disabled={!period}
              />
              <TableBtn type="submit">{editScheduleId ? "Update Schedule" : "Add Schedule"}</TableBtn>
              {editScheduleId && (
                <TableBtn
                  type="button"
                  onClick={() => {
                    setSelectedUser("");
                    setDay("");
                    setPeriod("");
                    setStartTime("");
                    setEndTime("");
                    setEditScheduleId(null);
                    setError("");
                  }}
                >
                  Cancel Edit
                </TableBtn>
              )}
            </ScheduleForm>
          </ScheduleInputContainer>
          <Table>
            <Thead>
              <TrCell>
                <ThCell>User</ThCell>
                <ThCell>Day</ThCell>
                <ThCell>Period</ThCell>
                <ThCell>Start Time</ThCell>
                <ThCell>End Time</ThCell>
                <ThCell>Action</ThCell>
              </TrCell>
            </Thead>
            <Tbody>
              {filteredSchedules.length > 0 ? (
                filteredSchedules.map((schedule) => {
                  const user = users.find((u) => u.id === Number(schedule.userId) || u.id.toString() === schedule.userId);
                  return (
                    <TrCell key={schedule.id}>
                      <TdCell>{user ? `${user.firstname} ${user.lastname}` : `User not found (ID: ${schedule.userId})`}</TdCell>
                      <TdCell>{schedule.day}</TdCell>
                      <TdCell>{schedule.period}</TdCell>
                      <TdCell>{formatTimeTo12Hour(schedule.start_time)}</TdCell>
                      <TdCell>{formatTimeTo12Hour(schedule.end_time)}</TdCell>
                      <TdCell>
                        <TableBtn onClick={() => handleEdit(schedule)}>Edit</TableBtn>
                        <TableBtn onClick={() => handleDelete(schedule.id)}>Delete</TableBtn>
                      </TdCell>
                    </TrCell>
                  );
                })
              ) : (
                <TrCell>
                  <TdCell colSpan="6">{searchQuery ? "No schedules found for search" : "No schedules available"}</TdCell>
                </TrCell>
              )}
            </Tbody>
          </Table>
        </>
      )}
    </AdminCon>
  );
}

export default AdminScheduleManager;