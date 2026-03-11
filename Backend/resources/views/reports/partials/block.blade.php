@php($type = $block['type'] ?? 'paragraph')

@if ($type === 'paragraph')
    <p>{!! nl2br(e($block['text'] ?? '')) !!}</p>
@elseif($type === 'bullets')
    <ul>
        @foreach ($block['items'] ?? [] as $item)
            <li>{{ $item }}</li>
        @endforeach
    </ul>
@elseif($type === 'kpis')
    <table>
        <tbody>
            @foreach ($block['items'] ?? [] as $k)
                <tr>
                    <th style="width:45%">{{ $k['label'] ?? 'KPI' }}</th>
                    <td>{{ $k['value'] ?? '—' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
@elseif($type === 'table')
    @php($cols = $block['columns'] ?? [])
    @php($rows = $block['rows'] ?? [])
    <table>
        @if (!empty($cols))
            <thead>
                <tr>
                    @foreach ($cols as $c)
                        <th>{{ $c }}</th>
                    @endforeach
                </tr>
            </thead>
        @endif
        <tbody>
            @foreach ($rows as $r)
                <tr>
                    @foreach ($r as $cell)
                        <td>{!! nl2br(e((string) $cell)) !!}</td>
                    @endforeach
                </tr>
            @endforeach
        </tbody>
    </table>
@elseif($type === 'subsection')
    <h3>{{ $block['title'] ?? 'Subsection' }}</h3>
    @foreach ($block['blocks'] ?? [] as $b)
        @include('reports.partials.block', ['block' => $b])
    @endforeach
@endif
