<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "reactphp");

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

// Get POST data
$input = json_decode(file_get_contents("php://input"), true);
$userId = $input['userId'] ?? '';
$status = $input['status'] ?? '';

if (!$userId || !$status || !in_array($status, ['accepted', 'rejected'])) {
    echo json_encode(["success" => false, "message" => "Invalid input"]);
    exit;
}

// Update status in dashboard_tbl
$sql = "UPDATE dashboard_tbl SET status = ? WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("si", $status, $userId);

if ($stmt->execute()) {
    // Fetch user details for notification (join with users_tbl for email and firstname)
    $userSql = "SELECT u.email, u.firstname 
                FROM dashboard_tbl d 
                JOIN users_tbl u ON d.user_id = u.id 
                WHERE d.id = ?";
    $userStmt = $conn->prepare($userSql);
    $userStmt->bind_param("i", $userId);
    $userStmt->execute();
    $userResult = $userStmt->get_result();
    $user = $userResult->fetch_assoc();

    if ($user) {
        $to = $user['email'];
        $subject = "Application Status Update";
        $message = "Dear {$user['firstname']},\n\nYour application has been " . 
                   ($status === 'accepted' ? 'accepted' : 'rejected') . 
                   ".\n\nBest regards,\nYour Company";
        $headers = "From: no-reply@yourcompany.com";

        // Uncomment to enable actual email sending
         //mail($to, $subject, $message, $headers);
    }

    echo json_encode(["success" => true, "message" => "Status updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update status"]);
}

$stmt->close();
if (isset($userStmt)) {
    $userStmt->close();
}
$conn->close();
?>