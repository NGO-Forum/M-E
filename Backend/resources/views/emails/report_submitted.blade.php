<h2>New Progress Report Submission</h2>

<p>Dear {{ $report->user->name }},</p>

<p>
We would like to inform you that a new progress report has been successfully submitted and is now available for your review.
</p>

<hr>

<p><strong>Activity Code:</strong> {{ $report->activity->activity_code ?? '-' }}</p>
<p><strong>Submitted By:</strong> {{ $report->user->name ?? '-' }}</p>
<p><strong>Program:</strong> {{ $report->program ?? '-' }}</p>
<p><strong>Report Date:</strong> 
{{ \Carbon\Carbon::parse($report->report_date)->format('d F Y') ?? '-' }}
</p>
<p><strong>Status:</strong> {{ $report->status ?? '-' }}</p>

<hr>

<p>
Please log in to the M&E Management System to review the report details, verify information, and take any necessary action.
</p>

<p>
Timely review and validation are essential to ensure accurate reporting and program monitoring.
</p>

<br>

<p>Kind regards,</p>
<p><strong>M&E Management System</strong></p>