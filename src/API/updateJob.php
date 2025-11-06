<?php
// Set timezone to PHT
date_default_timezone_set('Asia/Manila');

// Suppress PHP warnings to prevent HTML output
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL);

// Log errors to a file
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error.log');

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Check if mysqli extension is loaded
if (!extension_loaded('mysqli')) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "mysqli extension is not loaded"]);
    exit;
}

$conn = new mysqli("localhost", "root", "", "reactphp");

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed: " . $conn->connect_error]);
    exit;
}

// Verify table existence
$result = $conn->query("SHOW TABLES LIKE 'jobs'");
if ($result->num_rows === 0) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Table 'jobs' does not exist"]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed"]);
    exit;
}

$id = $_POST['id'] ?? '';
$jobPosition = $_POST['jobPosition'] ?? '';
$jobDescription = $_POST['jobDescription'] ?? '';
$descriptionBullets = $_POST['descriptionBullets'] ?? '[]';
$requirementsBullets = $_POST['requirementsBullets'] ?? '[]';
$location = $_POST['location'] ?? 'Remote (PH-based)';
$type = $_POST['type'] ?? 'Full-time · Permanent';
$salary = $_POST['salary'] ?? '₱50,000–₱70,000/month';
$postedDate = $_POST['postedDate'] ? date('Y-m-d H:i:s', strtotime($_POST['postedDate'])) : date('Y-m-d H:i:s'); // Use PHT timestamp

if (empty($id) || empty($jobPosition) || empty($jobDescription)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing required fields"]);
    exit;
}

// Validate JSON for bullets
if (!json_decode($descriptionBullets) || !json_decode($requirementsBullets)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid JSON format for descriptionBullets or requirementsBullets"]);
    exit;
}

$stmt = $conn->prepare("UPDATE jobs SET position = ?, description = ?, description_bullets = ?, requirements_bullets = ?, location = ?, type = ?, salary = ?, posted_date = ? WHERE id = ?");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Prepare statement failed: " . $conn->error]);
    exit;
}

$stmt->bind_param("ssssssssi", $jobPosition, $jobDescription, $descriptionBullets, $requirementsBullets, $location, $type, $salary, $postedDate, $id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode(["success" => true, "message" => "Job updated successfully"]);
    } else {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "Job not found"]);
    }
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to update job: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>