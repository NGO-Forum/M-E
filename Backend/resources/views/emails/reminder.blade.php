<p>Dear {{ $activity->user->name ?? 'User' }},</p>

<p>
This is a friendly reminder that the activity 
<strong>{{ $activity->activity_code }}</strong> 
is scheduled to conclude on 
<strong>{{ \Carbon\Carbon::parse($activity->end_date)->format('d F Y') }}</strong>.
</p>

<p>
As of today, we have not received your progress report for this activity.  
Kindly ensure that the report is completed and submitted within the next five (5) days.
</p>

<p>
Timely submission is important for accurate monitoring, evaluation, and reporting.
If you have already submitted the report, please disregard this message.
</p>

<p>
Should you require any assistance, please do not hesitate to contact the system administrator.
</p>

<br>

<p>Best regards,</p>
<p><strong>M&E Management System</strong></p>
