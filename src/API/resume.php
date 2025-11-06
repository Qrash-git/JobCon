<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "reactphp");

if ($conn->connect_error) {
    die(json_encode(["success" => false, "message" => "Database connection failed"]));
}

$email = $_POST['email'] ?? '';
$jobPosition = $_POST['jobPosition'] ?? '';
$resume = $_FILES['resume'] ?? null;

if (!$email || !$jobPosition || !$resume) {
    echo json_encode(["success" => false, "message" => "Email, job position, and resume file are required"]);
    exit;
}

// Get user_id from users_tbl
$stmt = $conn->prepare("SELECT id FROM users_tbl WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

if (!$user) {
    echo json_encode(["success" => false, "message" => "User not found for email: " . $email]);
    exit;
}

$user_id = $user['id'];

// Handle file upload
$upload_dir = "uploads/";
if (!is_dir($upload_dir)) {
    mkdir($upload_dir, 0755, true);
}
$filename = time() . "_" . basename($resume['name']);
$upload_path = $upload_dir . $filename;

if (!move_uploaded_file($resume['tmp_name'], $upload_path)) {
    echo json_encode(["success" => false, "message" => "Failed to upload resume file"]);
    exit;
}

// Insert into dashboard_tbl
$stmt = $conn->prepare("INSERT INTO dashboard_tbl (user_id, job_position, filename, upload_date) VALUES (?, ?, ?, NOW())");
$stmt->bind_param("iss", $user_id, $jobPosition, $filename);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Resume uploaded successfully",
        "newJob" => [
            "position" => $jobPosition,
            "resume" => $filename,
            "uploadDate" => date("Y-m-d H:i:s")
        ]
    ]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to save resume"]);
}

$stmt->close();
$conn->close();
?>