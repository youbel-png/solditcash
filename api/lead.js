export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, phone, email, street, city, state, zip } = req.body;

  if (!name || !phone || !email || !street || !city || !zip) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ') || '-';

  try {
    const response = await fetch('https://api.lofty.com/v1.0/leads', {
      method: 'POST',
      headers: {
        'Authorization': `token ${process.env.LOFTY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName: firstName,
        lastName: lastName,
        phones: [phone],
        emails: [email],
        streetAddress: street,
        city: city,
        state: state || 'FL',
        zipCode: zip,
        source: 'SoldItCash.com',
        tags: ['solditcash', 'cash-vs-more'],
        notes: 'Source: solditcash.com landing page. Consented to call, text, and email.',
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Lofty API error:', errorData);
      return res.status(500).json({ error: 'Failed to submit lead' });
    }

    const data = await response.json();
    return res.status(200).json({ success: true, id: data.leadId });
  } catch (error) {
    console.error('Lead submission error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
}
