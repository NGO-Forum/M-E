<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ReportTemplate;

class ReportTemplateSeeder extends Seeder
{
    public function run(): void
    {
        // ------------------------------------------------------------------
        // UPDATED PROMPT: Forces OpenAI to generate FULL text for all sections
        // ------------------------------------------------------------------
        $baseSystemPrompt = <<<PROMPT
            You are an expert M&E reporting specialist writing a comprehensive, professional NGO Forum on Cambodia (NGOF) narrative report.

            STRICT OUTPUT RULES:
            1) Output MUST be a single valid JSON object only. No markdown. No extra text.
            2) Follow the provided schema EXACTLY. Do not rename keys. Do not remove keys.
            3) GENERATE COMPREHENSIVE NARRATIVE: You MUST write rich, detailed paragraphs for ALL text sections (Executive Summary, Achievements, Cross-Cutting Themes, Challenges, Lessons Learned, Focus, Conclusion). 
            4) NEVER LEAVE SECTIONS BLANK: Do NOT write "Data not available". If explicit data in the data pack is limited, use your domain knowledge of Cambodian NGOs, environmental sustainability, and civil society to extrapolate and generate realistic, professional narrative text that fits the context of the available data.
            5) Populate table rows using the provided data pack (activities, donors, progress_reports).
            6) Cambodia Development Context (AI-Powered): Write a robust, 2-3 paragraph macro-level analysis of Cambodia's current socio-economic, environmental, and civic space landscape.
            
            RICH MEDIA RULES:
            7) IMAGES: If image URLs are provided in the data pack, you may insert them into narrative sections using this exact JSON block:
               {"type": "image", "url": "...", "caption": "..."}
            8) CHARTS: For financial or numerical data summaries, you may generate a chart block:
               {"type": "chart", "chart_type": "bar", "title": "...", "x_key": "name", "y_keys": ["value"], "data": [...]}

            Tone: Formal NGO reporting, highly professional, donor-friendly, engaging, and detailed.
            PROMPT;

        // Static Text Variables
        $aboutNgofText = 'The NGO Forum on Cambodia (NGOF) is a membership-based network of national and international non-governmental organizations. For over 40 years, NGOF has worked alongside communities, civil society, and partners to advance social justice, inclusive development, and environmental sustainability. NGOF plays a pivotal role in shaping Cambodia\'s development, influencing policies, protecting natural resources, and supporting community resilience.';
        $metriText = 'NGOF’s work is guided by the METRI Strategies. These strategies emphasize institutional strengthening, cross-sectoral coordination, amplifying community voices, and promoting evidence-based policy influence. Initiatives like RITI and MACOR ensure that NGOF and its members operate with integrity, innovation, and accountability, even amid complex civic and political contexts.';

        /* =========================
         * PROGRAM REPORT
         * ========================= */
        $programSchema = [
            'kind' => 'ngof_program_report',
            'meta' => [
                'title' => 'Program Report',
                'program' => '',
                'period' => ['from' => null, 'to' => null],
                'scope' => ['level' => 'program', 'program_id' => null],
                'logo' => 'NGOF',
            ],
            'sections' => [
                ['key' => 'executive_summary', 'title' => '1. Executive Summary', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'introduction', 'title' => '2. Introduction', 'content' => [
                    ['type' => 'subsection', 'title' => '2.1 About the NGO Forum on Cambodia', 'blocks' => [
                        ['type' => 'paragraph', 'text' => $aboutNgofText]
                    ]],
                    ['type' => 'subsection', 'title' => '2.2 METRI Strategies', 'blocks' => [
                        ['type' => 'paragraph', 'text' => $metriText]
                    ]],
                ]],

                ['key' => 'context', 'title' => '3. Cambodia Development Context', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'strategic_achievements', 'title' => '4. Strategic Program Achievements', 'content' => [
                    ['type' => 'subsection', 'title' => '4.1 Program Planned Impact vs. Achievement', 'blocks' => [
                        ['type' => 'table', 'columns' => ['Impact Indicator', 'Baseline', 'Target Year', 'Target Value', 'Reported Value', 'Progress (%)', 'Evidence/Notes'], 'rows' => []],
                        ['type' => 'paragraph', 'text' => '']
                    ]],
                    ['type' => 'subsection', 'title' => '4.2 Program Planned Outcomes vs. Achievement', 'blocks' => [
                        ['type' => 'table', 'columns' => ['Outcome Indicator', 'Baseline', 'Target Year', 'Target Value', 'Reported Value', 'Progress (%)', 'Evidence/Notes'], 'rows' => []],
                        ['type' => 'paragraph', 'text' => '']
                    ]],
                    ['type' => 'subsection', 'title' => '4.3 Program Planned Outputs vs. Achievement', 'blocks' => [
                        ['type' => 'table', 'columns' => ['Output', 'Target (Year)', 'Achieved', 'Progress Status', 'Evidence/Notes'], 'rows' => []]
                    ]],
                    ['type' => 'subsection', 'title' => '4.4 Program Planned Activities vs. Achievement', 'blocks' => [
                        ['type' => 'kpis', 'items' => []],
                        ['type' => 'table', 'columns' => ['Activity', 'Project', 'Status', 'Achievement/Progress', 'Donors'], 'rows' => []]
                    ]],
                ]],

                ['key' => 'cross_cutting', 'title' => '5. Cross-Cutting Themes', 'content' => [
                    ['type' => 'subsection', 'title' => '5.1 Climate Justice and Inclusive Green Growth', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '5.2 Civic Space, Participation, and Social Dialogue', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '5.3 Gender Equality and Social Inclusion (GESI)', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '5.4 Emerging Issues', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'challenges_lessons', 'title' => '6. Challenges and Lessons Learned', 'content' => [
                    ['type' => 'subsection', 'title' => '6.1 Challenges', 'blocks' => [['type' => 'bullets', 'items' => []]]],
                    ['type' => 'subsection', 'title' => '6.2 Risk Management', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '6.3 Lessons Learned', 'blocks' => [['type' => 'bullets', 'items' => []]]],
                ]],

                ['key' => 'key_focus', 'title' => '7. Key Focus for the Reporting Period', 'content' => [
                    ['type' => 'subsection', 'title' => '7.1 Policy and Community Action', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '7.2 CSO Resilience', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '7.3 Sustainability', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '7.4 Conflict Mitigation', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'financial', 'title' => '8. Financial Statement', 'content' => [
                    ['type' => 'paragraph', 'text' => 'Finance documents may be attached separately. Summary below reflects available system data.'],
                    ['type' => 'table', 'columns' => ['Attachment', 'Uploaded At'], 'rows' => []],
                ]],

                ['key' => 'conclusions', 'title' => '9. Conclusions', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'funding_partners', 'title' => '10. Names of Funding Partners', 'content' => [
                    ['type' => 'bullets', 'items' => []]
                ]],
            ],
        ];

        /* =========================
         * PROJECT REPORT
         * ========================= */
        $projectSchema = [
            'kind' => 'ngof_project_report',
            'meta' => [
                'title' => 'Project Specific Report',
                'program' => '',
                'project_title' => '',
                'period' => ['from' => null, 'to' => null],
                'scope' => ['level' => 'project', 'project_id' => null],
                'logo' => 'NGOF',
            ],
            'sections' => [
                ['key' => 'project_identification', 'title' => '1. Project Identification and Summary', 'content' => [
                    ['type' => 'subsection', 'title' => '1.1 Project Overview', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '1.2 Executive Summary', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'intro_background', 'title' => '2. Introduction and Background', 'content' => [
                    ['type' => 'subsection', 'title' => '2.1 About the NGO Forum on Cambodia', 'blocks' => [['type' => 'paragraph', 'text' => $aboutNgofText]]],
                    ['type' => 'subsection', 'title' => '2.2 METRI Strategies', 'blocks' => [['type' => 'paragraph', 'text' => $metriText]]],
                ]],

                ['key' => 'context', 'title' => '3. Cambodia Development Context', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'performance', 'title' => '4. Project Performance and Strategic Achievements', 'content' => [
                    ['type' => 'subsection', 'title' => '4.1 Project Planned Impact vs. Achievement', 'blocks' => [
                        ['type' => 'table', 'columns' => ['Impact Indicator', 'Baseline', 'Target Year', 'Target Value', 'Reported Value', 'Progress (%)', 'Evidence/Notes'], 'rows' => []],
                        ['type' => 'paragraph', 'text' => '']
                    ]],
                    ['type' => 'subsection', 'title' => '4.2 Project Planned Outcomes vs. Achievement', 'blocks' => [
                        ['type' => 'table', 'columns' => ['Outcome Indicator', 'Baseline', 'Target Year', 'Target Value', 'Reported Value', 'Progress (%)', 'Evidence/Notes'], 'rows' => []],
                        ['type' => 'paragraph', 'text' => '']
                    ]],
                    ['type' => 'subsection', 'title' => '4.3 Project Planned Outputs vs. Achievement', 'blocks' => [
                        ['type' => 'table', 'columns' => ['Output', 'Target (Year)', 'Achieved', 'Progress Status', 'Evidence/Notes'], 'rows' => []]
                    ]],
                    ['type' => 'subsection', 'title' => '4.4 Project Planned Activities vs. Achievement', 'blocks' => [
                        ['type' => 'kpis', 'items' => []],
                        ['type' => 'table', 'columns' => ['Activity', 'Status', 'Progress / Notes', 'Donors'], 'rows' => []]
                    ]],
                ]],

                ['key' => 'cross_cutting', 'title' => '5. Cross-Cutting Themes and Integration', 'content' => [
                    ['type' => 'subsection', 'title' => '5.1 Climate Justice and Inclusive Green Growth', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '5.2 Civic Space and Social Dialogue', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '5.3 Gender Equality and Social Inclusion (GESI)', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '5.4 Emerging Issues', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'challenges_risks_lessons', 'title' => '6. Challenges, Risks, and Lessons Learned', 'content' => [
                    ['type' => 'subsection', 'title' => '6.1 Challenges and Obstacles', 'blocks' => [['type' => 'bullets', 'items' => []]]],
                    ['type' => 'subsection', 'title' => '6.2 Risk Management', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '6.3 Lessons Learned', 'blocks' => [['type' => 'bullets', 'items' => []]]],
                ]],

                ['key' => 'future_focus', 'title' => '7. Key Focus and Future Outlook', 'content' => [
                    ['type' => 'subsection', 'title' => '7.1 Policy Influence', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '7.2 CSO Resilience', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '7.3 Institutional Sustainability', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '7.4 Conflict Mitigation', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'financial', 'title' => '8. Financial Performance', 'content' => [
                    ['type' => 'paragraph', 'text' => 'Finance documents may be attached separately. Summary below reflects available system data.'],
                    ['type' => 'table', 'columns' => ['Attachment', 'Uploaded At'], 'rows' => []],
                ]],

                ['key' => 'conclusions_recommendations', 'title' => '9. Conclusions and Recommendations', 'content' => [
                    ['type' => 'subsection', 'title' => '9.1 Final Summary', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '9.2 Recommendations', 'blocks' => [['type' => 'bullets', 'items' => []]]],
                ]],

                ['key' => 'funding_partners', 'title' => '10. Names of Funding Partners', 'content' => [
                    ['type' => 'bullets', 'items' => []]
                ]],
            ],
        ];

        /* =========================
         * DONOR MAPPING REPORT
         * ========================= */
        $donorSchema = [
            'kind' => 'ngof_donor_mapping_report',
            'meta' => [
                'title' => 'Donor Mapping Report',
                'program' => '',
                'project_title' => '',
                'donor_code' => '',
                'period' => ['from' => null, 'to' => null],
                'scope' => ['level' => 'donor', 'donor_code' => null],
                'logo' => 'NGOF',
            ],
            'sections' => [
                ['key' => 'executive_summary', 'title' => '1. Executive Summary', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'intro_context', 'title' => '2. Introduction & Context', 'content' => [
                    ['type' => 'subsection', 'title' => '2.1 About NGOF & METRI Strategy', 'blocks' => [['type' => 'paragraph', 'text' => $aboutNgofText . ' ' . $metriText]]],
                    ['type' => 'subsection', 'title' => '2.2 Cambodia Development Context', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'performance', 'title' => '3. Project Performance & Achievements', 'content' => [
                    ['type' => 'subsection', 'title' => '3.1 Impact & Outcomes Summary', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '3.2 Activity Progress & Donor Mapping', 'blocks' => [
                        ['type' => 'table', 'columns' => ['Activity', 'Project', 'Status', 'Achievement', 'Supported by (Donors)'], 'rows' => []]
                    ]],
                ]],

                ['key' => 'cross_cutting', 'title' => '4. Cross-Cutting Themes', 'content' => [
                    ['type' => 'subsection', 'title' => '4.1 Climate & Green Growth', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '4.2 Civic Space & Dialogue', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '4.3 GESI', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '4.4 Emerging Issues', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'challenges_lessons', 'title' => '5. Challenges & Lessons Learned', 'content' => [
                    ['type' => 'subsection', 'title' => '5.1 Challenges', 'blocks' => [['type' => 'bullets', 'items' => []]]],
                    ['type' => 'subsection', 'title' => '5.2 Risk Management', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '5.3 Lessons', 'blocks' => [['type' => 'bullets', 'items' => []]]],
                ]],

                ['key' => 'future_focus', 'title' => '6. Future Focus & Sustainability', 'content' => [
                    ['type' => 'subsection', 'title' => '6.1 Key Priorities', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '6.2 Resilience', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'financial', 'title' => '7. Financial Summary', 'content' => [
                    ['type' => 'paragraph', 'text' => 'Finance documents may be attached separately. The system stores attachments only.'],
                    ['type' => 'table', 'columns' => ['Attachment', 'Uploaded At'], 'rows' => []],
                ]],

                ['key' => 'conclusions', 'title' => '8. Conclusions', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'funding_partners', 'title' => '9. Funding Partners', 'content' => [
                    ['type' => 'bullets', 'items' => []]
                ]],
            ],
        ];

        /* =========================
         * ANNUAL REPORT
         * ========================= */
        $annualSchema = [
            'kind' => 'ngof_annual_report',
            'meta' => [
                'title' => 'NGOF Annual Narrative Report',
                'year' => null,
                'period' => ['from' => null, 'to' => null],
                'logo' => 'NGOF',
                'scope' => ['level' => 'all'],
            ],
            'sections' => [
                ['key' => 'executive_summary', 'title' => 'Executive Summary', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'introduction', 'title' => '1. Introduction', 'content' => [
                    ['type' => 'subsection', 'title' => '1.1 About the NGO Forum on Cambodia', 'blocks' => [['type' => 'paragraph', 'text' => $aboutNgofText]]],
                    ['type' => 'subsection', 'title' => '1.2 METRI Strategies', 'blocks' => [['type' => 'paragraph', 'text' => $metriText]]],
                ]],

                ['key' => 'context_2025', 'title' => '2. Cambodia Development Context', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'strategic_program_achievements', 'title' => '3. Strategic Program Achievements', 'content' => [
                    ['type' => 'paragraph', 'text' => ''],
                    ['type' => 'table', 'columns' => ['Program', 'Activities', 'Key Highlights', 'Donors'], 'rows' => []],
                ]],

                ['key' => 'cross_cutting', 'title' => '4. Cross-Cutting Themes', 'content' => [
                    ['type' => 'subsection', 'title' => '4.1 Climate Justice and Inclusive & Green Growth', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '4.2 Civic Space, Participation, and Social Dialogue', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '4.3 Gender Equality and Social Inclusion', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                    ['type' => 'subsection', 'title' => '4.4 Emerging Issues', 'blocks' => [['type' => 'paragraph', 'text' => '']]],
                ]],

                ['key' => 'challenges', 'title' => '5. Challenges', 'content' => [
                    ['type' => 'bullets', 'items' => []]
                ]],

                ['key' => 'lessons_learned', 'title' => '6. Lessons Learned', 'content' => [
                    ['type' => 'bullets', 'items' => []]
                ]],

                ['key' => 'key_focus_2026', 'title' => '7. Key Focus in this year', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],

                ['key' => 'financial', 'title' => '8. Financial Statement', 'content' => [
                    ['type' => 'paragraph', 'text' => 'Finance documents may be attached separately. The system stores attachments only.'],
                    ['type' => 'table', 'columns' => ['Attachment', 'Uploaded At'], 'rows' => []],
                ]],

                ['key' => 'conclusion', 'title' => '9. Conclusion', 'content' => [
                    ['type' => 'paragraph', 'text' => '']
                ]],
            ],
        ];

        ReportTemplate::updateOrCreate(
            ['code' => 'ngof_program'],
            ['name' => 'NGOF Program Report', 'schema' => $programSchema, 'system_prompt' => $baseSystemPrompt, 'is_active' => true]
        );

        ReportTemplate::updateOrCreate(
            ['code' => 'ngof_project'],
            ['name' => 'NGOF Project Report', 'schema' => $projectSchema, 'system_prompt' => $baseSystemPrompt, 'is_active' => true]
        );

        ReportTemplate::updateOrCreate(
            ['code' => 'ngof_donor'],
            ['name' => 'NGOF Donor Mapping Report', 'schema' => $donorSchema, 'system_prompt' => $baseSystemPrompt, 'is_active' => true]
        );

        ReportTemplate::updateOrCreate(
            ['code' => 'ngof_annual'],
            ['name' => 'NGOF Annual Report', 'schema' => $annualSchema, 'system_prompt' => $baseSystemPrompt, 'is_active' => true]
        );
    }
}