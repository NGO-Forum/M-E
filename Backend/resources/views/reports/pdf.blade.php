<!doctype html>
<html>

<head>
    <meta charset="utf-8">

    <style>
        @page {
            margin: 22mm 18mm 18mm 18mm;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            color: #111;
        }

        /* COVER */
        .cover {
            text-align: center;
            padding-top: 20px;
        }

        .logo {
            height: 120px;
            margin-bottom: 10px;
        }

        .title {
            font-size: 22px;
            font-weight: bold;
            color: green;
            font-family: "DejaVu Serif", serif;
        }

        .period {
            margin-top: 20px;
            font-size: 12px;
        }

        /* TOC */
        .toc {
            margin-top: 20px;
        }

        .toc h2 {
            font-size: 16px;
            margin-bottom: 10px;
        }

        .toc ul {
            list-style: none;
            padding-left: 0;
        }

        .toc li {
            border-bottom: 1px dotted #aaa;
            padding: 4px 0;
        }

        /* CONTENT */
        h1 {
            font-size: 20px;
            margin: 0 0 6px;
        }

        h2 {
            font-size: 15px;
            margin: 18px 0 6px;
        }

        h3 {
            font-size: 13px;
            margin: 12px 0 6px;
        }

        .page-break {
            page-break-after: always;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin: 8px 0;
        }

        th,
        td {
            border: 1px solid #ddd;
            padding: 6px;
        }

        th {
            background: #f5f5f5;
        }

        ul {
            margin: 6px 0 6px 18px;
        }
    </style>
</head>

<body>

    @php($doc = $doc ?? [])

    {{-- =========================
    COVER PAGE
========================= --}}
    <div class="cover">

        <img class="logo" src="{{ public_path('logo.jpg') }}" alt="NGOF">

        <div class="title">
            {{ data_get($doc, 'meta.title', 'Report') }}
        </div>

        <div class="period">
            Period:
            {{ data_get($doc, 'meta.period.from', '—') }}
            to
            {{ data_get($doc, 'meta.period.to', '—') }}
        </div>

    </div>


    {{-- =========================
    TABLE OF CONTENTS
========================= --}}
    <div class="toc">

        <h2>Table of Contents</h2>

        <ul>
            @foreach ($doc['sections'] ?? [] as $i => $sec)
                <li>
                    {{ $sec['title'] ?? 'Section' }}
                </li>
            @endforeach
        </ul>

    </div>

    <div class="page-break"></div>


    {{-- =========================
    REPORT CONTENT
========================= --}}

    @foreach ($doc['sections'] ?? [] as $sec)
        <h2>{{ $sec['title'] ?? 'Section' }}</h2>

        @foreach ($sec['content'] ?? [] as $block)
            @include('reports.partials.block', ['block' => $block])
        @endforeach
    @endforeach


</body>

</html>
