import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { landsAPI } from '../services/api';
import CallBackModal from '../components/CallBackModal';
import ProjectImage from '../components/ProjectImage';
import { WHATSAPP_NUMBER } from '../utils/whatsapp';
import { isVideoUrl } from '../utils/projectUtils';
import { areaText, placeText, statusBadge } from '../utils/landUtils';
import { MdOutlineLocationOn, MdOutlineMap, MdOutlinePhone, MdCheckCircleOutline, MdArrowBack } from 'react-icons/md';
import { FaWhatsapp } from 'react-icons/fa';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function LandDetail() {
  const { id } = useParams();
  const [land, setLand] = useState(null);
  const [state, setState] = useState('loading'); // loading | ok | missing
  const [active, setActive] = useState(0);
  const [callBack, setCallBack] = useState(false);

  useEffect(() => {
    setState('loading');
    landsAPI.getOne(id)
      .then(res => { setLand(res.data.data); setActive(0); setState('ok'); })
      .catch(() => setState('missing'));
  }, [id]);

  if (state === 'loading') {
    return <div className="min-h-screen flex items-center justify-center text-gold"><AiOutlineLoading3Quarters className="w-8 h-8 animate-spin" /></div>;
  }
  if (state === 'missing' || !land) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-6 pt-20">
        <div>
          <h2 className="font-heading text-3xl font-bold text-gray-900 mb-4">Land not found</h2>
          <Link to="/lands" className="btn-gold">Back to all lands</Link>
        </div>
      </div>
    );
  }

  const media = [land.img, ...(land.gallery || [])].filter(Boolean);
  const current = media[active];
  const facts = [
    ['Land type', land.landType],
    ['Area', areaText(land)],
    ['Dimensions', land.dimensions],
    ['Facing', land.facing],
    ['Road width', land.roadWidth],
    ['Approval', land.approval],
    ['Khata', land.khataType],
    ['Landmark', land.landmark],
    ['Pincode', land.pincode],
  ].filter(([, v]) => v);

  const waText = encodeURIComponent(`Hi, I am interested in the land "${land.title}" (${placeText(land)}). Please share more details.`);
  const card = 'bg-white rounded-2xl border border-gray-100 shadow-[0_2px_14px_rgba(0,0,0,0.06)] p-6 sm:p-8';

  return (
    <div className="bg-[#f9f7f4] pt-36 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Link to="/lands" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gold mb-5">
          <MdArrowBack /> All lands
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Media */}
            <div className={`${card} !p-3`}>
              <div className="relative h-[280px] sm:h-[440px] bg-gray-100 overflow-hidden rounded-xl">
                {current && isVideoUrl(current)
                  ? <video key={current} src={current} controls className="w-full h-full object-contain bg-black" />
                  : <ProjectImage src={current} alt={land.title} label="Photo coming soon" className="w-full h-full object-cover" />}
                <span className={`absolute top-3 left-3 text-xs font-bold uppercase tracking-wider px-3 py-1 ${statusBadge[land.status]}`}>{land.status}</span>
              </div>
              {media.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {media.map((m, i) => (
                    <button key={m + i} onClick={() => setActive(i)}
                      className={`w-24 h-16 shrink-0 overflow-hidden rounded-md border-2 ${i === active ? 'border-gold' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                      {isVideoUrl(m)
                        ? <video src={m} muted preload="metadata" className="w-full h-full object-cover" />
                        : <img src={m} alt="" className="w-full h-full object-cover" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Overview */}
            <div className={card}>
              <p className="text-gold tracking-[0.3em] uppercase text-xs font-semibold mb-2">{land.landType}</p>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{land.title}</h1>
              <p className="flex items-start gap-2 text-gray-500 mb-6">
                <MdOutlineLocationOn className="text-gold w-5 h-5 mt-0.5 shrink-0" />
                <span>{[land.location, placeText(land)].filter(Boolean).join(', ')}</span>
              </p>
              <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">Land Details</h2>
              <div className="grid sm:grid-cols-2 gap-x-8">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5 border-b border-gray-100 text-sm">
                    <span className="text-gray-400">{k}</span>
                    <span className="text-gray-900 font-medium text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {land.description && (
              <div className={card}>
                <h2 className="font-heading text-xl font-bold text-gray-900 mb-3">About This Land</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">{land.description}</p>
              </div>
            )}

            {land.highlights?.length > 0 && (
              <div className={card}>
                <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">Highlights</h2>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {land.highlights.map(h => (
                    <li key={h} className="flex items-start gap-2 text-gray-600 text-sm"><MdCheckCircleOutline className="text-gold w-5 h-5 shrink-0" />{h}</li>
                  ))}
                </ul>
              </div>
            )}

            {land.documents?.length > 0 && (
              <div className={card}>
                <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">Documents Available</h2>
                <div className="flex flex-wrap gap-2">
                  {land.documents.map(d => (
                    <span key={d} className="text-sm bg-green-50 text-green-700 border border-green-200 rounded-full px-3 py-1">{d}</span>
                  ))}
                </div>
              </div>
            )}

            {land.nearby?.length > 0 && (
              <div className={card}>
                <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">Nearby</h2>
                <div className="grid sm:grid-cols-2 gap-x-8">
                  {land.nearby.map(n => (
                    <div key={n.place} className="flex justify-between py-2.5 border-b border-gray-100 text-sm">
                      <span className="text-gray-700">{n.place}</span><span className="text-gray-400">{n.distance}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Price + enquiry */}
          <aside className="lg:sticky lg:top-32 self-start space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_14px_rgba(0,0,0,0.06)] overflow-hidden">
              <div className="h-1 bg-gold-gradient" />
              <div className="p-6">
                <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">Price</p>
                <p className="font-heading font-black text-3xl gold-text">{land.price}</p>
                {land.pricePerUnit && <p className="text-gray-500 text-sm mt-1">{land.pricePerUnit}</p>}
                {land.priceNegotiable && <p className="text-green-600 text-xs font-semibold mt-1">Price negotiable</p>}
                <p className="text-gray-500 text-sm mt-4">{areaText(land)}</p>

                {land.status === 'Sold' ? (
                  <p className="mt-5 text-center bg-red-50 text-red-600 font-semibold text-sm py-3 border border-red-100">This land has been sold</p>
                ) : (
                  <div className="mt-5 space-y-3">
                    <button onClick={() => setCallBack(true)}
                      className="w-full flex items-center justify-center gap-2 bg-gold-gradient text-white font-heading font-bold tracking-widest uppercase py-3.5 text-sm hover:opacity-90">
                      <MdOutlinePhone className="w-4 h-4" /> Request Call Back
                    </button>
                    <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`} target="_blank" rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-green-600 text-white font-bold tracking-widest uppercase py-3.5 text-sm hover:bg-green-700">
                      <FaWhatsapp className="w-4 h-4" /> WhatsApp Us
                    </a>
                  </div>
                )}
                {land.mapLink && (
                  <a href={land.mapLink} target="_blank" rel="noopener noreferrer"
                    className="mt-3 w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-600 hover:border-gold hover:text-gold font-bold tracking-widest uppercase py-3 text-xs transition-colors">
                    <MdOutlineMap className="w-4 h-4" /> View on Map
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {callBack && (
        <CallBackModal project={{ name: land.title, type: `Land - ${land.landType}`, location: placeText(land) }}
          note={`${areaText(land)}, ${land.price}`} onClose={() => setCallBack(false)} />
      )}
    </div>
  );
}
