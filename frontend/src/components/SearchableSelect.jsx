import { Autocomplete, Box, TextField, Typography } from '@mui/material';

export default function AirportAutocomplete({ label, airports = [], value, onChange, required = false }) {
  const selected = airports.find((a) => a.iataCode === value) || null;

  return (
    <Autocomplete
      options={airports}
      value={selected}
      onChange={(event, option) => onChange(option ? option.iataCode : '')}
      getOptionLabel={(option) => `${option.city} (${option.iataCode})`}
      isOptionEqualToValue={(option, val) => option.iataCode === val.iataCode}
      filterOptions={(options, { inputValue }) => {
        const q = inputValue.trim().toLowerCase();
        if (!q) return options;
        return options.filter((o) =>
          `${o.city} ${o.iataCode} ${o.name || ''} ${o.country || ''}`.toLowerCase().includes(q)
        );
      }}
      noOptionsText="No matching airport found"
      openOnFocus
      clearOnEscape
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          required={required}
          placeholder="Search city, airport or IATA code…"
          InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
        />
      )}
      renderOption={(props, option) => {
        const { key, ...optionProps } = props;
        return (
          <Box key={key} component="li" {...optionProps} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start !important' }}>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: '#10254F', lineHeight: 1.3 }}>
              {option.city} ({option.iataCode})
            </Typography>
            <Typography sx={{ fontSize: 11, color: '#6B7C93', lineHeight: 1.35 }}>
              {option.name}{option.country ? ` · ${option.country}` : ''}
            </Typography>
          </Box>
        );
      }}
      sx={{ minWidth: 0, '& .MuiOutlinedInput-root': { background: '#fff' } }}
    />
  );
}
