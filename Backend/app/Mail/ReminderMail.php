<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ReminderMail extends Mailable
{
    use SerializesModels;

    public $activity;

    public function __construct($activity)
    {
        $this->activity = $activity;
    }

    public function build()
    {
        return $this->subject('Reminder: Please Submit Your Report of activity')
            ->view('emails.reminder');
    }
}
