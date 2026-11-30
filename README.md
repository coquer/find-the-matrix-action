# find-the-matrix-action

Filters a JSON list of services down to the ones you ask for, and adds each one's latest git tag. Use the output as a job matrix.

## Usage

```yaml
- id: matrix
  uses: coquer/find-the-matrix-action@v1.3.1
  with:
    haystack: ./matrix.json
    needle: '["organization","dummy-web"]'

# later: strategy.matrix.include: ${{ fromJSON(steps.matrix.outputs.filtered) }}
```

`matrix.json` is an array of objects:

```json
[{ "service": "organization", "type": "go" }]
```

## Inputs

| Name | Default | Description |
|------|---------|-------------|
| `haystack` | required | Path to the JSON array file |
| `needle` | required | Values to keep: JSON array or comma list |
| `key` | `service` | Field compared against `needle` |
| `tag` | | Use this tag for every item instead of looking tags up |
| `repository` | current repo | `owner/repo` to read tags from |
| `token` | `github.token` | Token for the tag lookup |

## Output

`filtered`: the matching items as JSON, each with `latest_tag` added. The latest tag is the highest version tag starting with the item's `key` value, e.g. `organization-v1.2.0`. The step fails if an item has no tag.

## Development

```sh
npm ci
npm test         # lint + unit tests
npm run package  # build dist/
```

Pushes to `solido` rebuild and commit `dist/` automatically.
