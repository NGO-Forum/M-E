<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ReportSubmittedMail extends Mailable
{
    use SerializesModels;

    public $report;
    public $recipient;

    public function __construct($report, $recipient)
    {
        $this->report = $report;
        $this->recipient = $recipient;
    }

    public function build()
    {
        return $this->subject('New Progress Report Submitted for Review')
            ->view('emails.report_submitted');
    }
}
