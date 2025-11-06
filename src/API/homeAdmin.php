<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, HEAD, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "reactphp");

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

// Query to get application data with user details
$sql = "SELECT d.id, u.firstname, u.lastname, u.email, u.pnumber, d.uploaded_at AS created_at, 
               d.filename, d.job_position, d.status 
        FROM dashboard_tbl d 
        JOIN users_tbl u ON d.user_id = u.id 
        ORDER BY d.uploaded_at DESC";

$stmt = $conn->prepare($sql);
$stmt->execute();
$result = $stmt->get_result();

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[] = [
        "id" => $row["id"],
        "firstname" => $row["firstname"],
        "lastname" => $row["lastname"],
        "email" => $row["email"],
        "pnumber" => $row["pnumber"],
        "created_at" => $row["created_at"],
        "filename" => $row["filename"],
        "job_position" => $row["job_position"] ?? "No job selected",
        "status" => $row["status"] ?? "pending"
    ];
}

echo json_encode(["success" => true, "users" => $users]);

$stmt->close();
$conn->close();
?>