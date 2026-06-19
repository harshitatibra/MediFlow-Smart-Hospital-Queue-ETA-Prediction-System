import { Request, Response } from 'express';
import axios from 'axios';

export const getTravelTime = async (req: Request, res: Response) => {
  try {
    const { origin, destination, eta } = req.query;
    if (!origin || !destination) {
      return res.status(400).json({ error: 'origin and destination required' });
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (apiKey) {
      const url = `https://maps.googleapis.com/maps/api/distancematrix/json`;
      const { data } = await axios.get(url, {
        params: { origins: origin, destinations: destination, key: apiKey, mode: 'driving' },
      });

      const element = data.rows?.[0]?.elements?.[0];
      if (element?.status === 'OK') {
        const durationSeconds = element.duration.value;
        const durationMinutes = Math.ceil(durationSeconds / 60);
        const etaDate = eta ? new Date(String(eta)) : new Date(Date.now() + 60 * 60 * 1000);
        const departureTime = new Date(etaDate.getTime() - (durationMinutes + 10) * 60 * 1000);

        return res.json({
          durationMinutes,
          durationText: element.duration.text,
          distanceText: element.distance.text,
          departureTime,
          etaTime: etaDate,
        });
      }
    }

    // Fallback: rough estimate based on straight-line distance
    const [oLat, oLng] = String(origin).split(',').map(Number);
    const [dLat, dLng] = String(destination).split(',').map(Number);

    if (!isNaN(oLat) && !isNaN(dLat)) {
      const R = 6371;
      const dLatR = ((dLat - oLat) * Math.PI) / 180;
      const dLngR = ((dLng - oLng) * Math.PI) / 180;
      const a =
        Math.sin(dLatR / 2) ** 2 +
        Math.cos((oLat * Math.PI) / 180) * Math.cos((dLat * Math.PI) / 180) * Math.sin(dLngR / 2) ** 2;
      const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const durationMinutes = Math.ceil((dist / 30) * 60); // assume 30 km/h avg
      const etaDate = eta ? new Date(String(eta)) : new Date(Date.now() + 60 * 60 * 1000);
      const departureTime = new Date(etaDate.getTime() - (durationMinutes + 10) * 60 * 1000);

      return res.json({
        durationMinutes,
        durationText: `~${durationMinutes} mins`,
        distanceText: `~${dist.toFixed(1)} km`,
        departureTime,
        etaTime: etaDate,
        estimated: true,
      });
    }

    res.status(400).json({ error: 'Could not calculate travel time' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Maps service failed' });
  }
};
