export function getHealth(req, res) {
  res.json({
    status: 'ok',
    service: 'roverlviv-api',
    time: new Date().toISOString(),
  });
}
