<?php
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.html');
    exit;
}
date_default_timezone_set('Asia/Kolkata');
$labels = ['name'=>'Full name','dob'=>'Date of birth','gender'=>'Gender','usn'=>'USN','course'=>'Course','semester'=>'Semester','email'=>'Email','mobile'=>'Mobile number','address'=>'Address'];
$errors = [];
foreach ($labels as $key => $label) {
    $v = $_POST[$key] ?? '';
    $data[$key] = is_string($v) ? trim($v) : '';
    if ($data[$key] === '' || strlen($data[$key]) > 1200) $errors[] = $label;
}
$data['usn'] = strtoupper($data['usn']);
if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) $errors[] = 'Email';
if (!preg_match('/^[0-9]{10}$/D', $data['mobile'])) $errors[] = 'Mobile number';
if (!preg_match('/^[1-8]$/D', $data['semester'])) $errors[] = 'Semester';
if (!in_array($data['course'], ['CSE','AIML','ECE','ISE'], true)) $errors[] = 'Course';
if (!in_array($data['gender'], ['Male','Female','Other','Prefer not to say'], true)) $errors[] = 'Gender';
$d = $data['dob'];
if (!preg_match('/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/D', $d, $parts)
    || !checkdate((int)$parts[2], (int)$parts[3], (int)$parts[1]) || $d > date('Y-m-d')) $errors[] = 'Date of birth';
if ($errors) http_response_code(422);
?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Registration review</title><link rel="stylesheet" href="style.css"></head>
<body><main class="summary-card"><header>CAMPUS DESK</header>
<?php if ($errors): ?>
<h1>Check your details</h1>
<p>Use your browser's Back button to correct these fields. <?= implode(', ', array_unique($errors)) ?></p>
<?php else: ?>
<h1>Registration summary</h1><p>Your details have not been saved.</p>
<section>
<?php foreach ($labels as $key => $label): ?>
<div><strong><?= $label ?></strong><p><?= htmlspecialchars($data[$key], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?></p></div>
<?php endforeach; ?>
</section>
<?php endif; ?>
<footer><a href="index.html">Start again</a>
<?php if (!$errors): ?><button onclick="window.print()">Print or save PDF</button><?php endif; ?></footer>
</main></body></html>
