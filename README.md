# StudyNest

PDF से पढ़ाई के छोटे नोट्स, टॉपिक के अनुसार MCQ, समय सीमा और अंक देखने की वेबसाइट। कक्षा 1–12 के लिए कक्षा और बोर्ड चुना जा सकता है। MP Board और CBSE विकल्प दिए गए हैं। नोट्स का आधार अपलोड की गई PDF है।

## क्या मिलता है

- हिन्दी और English इंटरफ़ेस, मोबाइल और डेस्कटॉप लेआउट।
- नाम याद रखने वाला स्थानीय डेमो। Supabase जोड़ने पर अलग-अलग विद्यार्थियों के खाते और साझा एडमिन रिपोर्ट।
- PDF के पेज और बनाए गए नोट्स सहेजना, PDF दोबारा डाउनलोड करना और नोट्स को प्रिंट या PDF में सहेजना।
- स्कैन PDF के लिए अंग्रेज़ी और हिन्दी OCR। पेज-दर-पेज प्रोसेसिंग, प्रगति, रुके हुए काम को फिर शुरू करना।
- विषयवार चार विकल्पों वाले MCQ, समय सीमा, सही/गलत/छोड़े गए उत्तर, अंक और उत्तर की व्याख्या। चाहें तो गलत उत्तर पर 0.25 अंक काटें।
- एडमिन में विद्यार्थियों, टेस्ट परिणामों और अपलोड/टेस्ट गतिविधियों के रिकॉर्ड।
- वैकल्पिक फ़ुल-स्क्रीन अभ्यास और टैब की दृश्यता बदलने का रिकॉर्ड। ब्राउज़र पूरे डिवाइस को लॉक नहीं कर सकता और इससे सभी प्रकार की नकल रोकने की गारंटी नहीं है।

## स्थानीय शुरुआत

Node.js 24 इंस्टॉल करें। इस फ़ोल्डर में टर्मिनल खोलकर चलाएँ।

```sh
npm ci
npm start
```

फिर http://localhost:3000 खोलें। नाम दर्ज करें और PDF अपलोड करें। बिना किसी key के टेक्स्ट निकालने और OCR से काम होता है। स्थानीय रिकॉर्ड `work/data` में रहते हैं और प्रोफ़ाइल पहचान इस ब्राउज़र में याद रहती है। यह मोड स्थानीय डेमो के लिए है। ब्राउज़र का डेटा मिटाने पर उस प्रोफ़ाइल तक पहुँच खो सकती है।

## Render और Supabase

1. Supabase पर Free प्रोजेक्ट बनाएँ। प्रोजेक्ट के Connect पेज से PostgreSQL **session pooler** का connection string लें। उसमें अपना database password भरें। प्रोजेक्ट Settings से Project URL और anon/public key लें।
2. इस पूरे फ़ोल्डर को अपने Git repository में रखें। `.env`, वास्तविक keys और `work/` अपलोड न करें।
3. Render में New Web Service से repository चुनें। Build command `npm ci`, Start command `npm start`, runtime Node और उपलब्ध हो तो Free plan चुनें। साथ की `render.yaml` से Blueprint भी बनाया जा सकता है।
4. Render के Environment में नीचे की values स्वयं डालें। ऐप पहली शुरुआत पर अपना database table बनाता है।

| Variable | क्या डालें |
| --- | --- |
| `DATABASE_URL` | Supabase PostgreSQL session pooler connection string |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase की anon/public key |
| `ADMIN_EMAILS` | एडमिन बनने वाले खातों के ईमेल, comma से अलग |
| `NODE_VERSION` | `24` |
| `MAX_PDF_MB` | वैकल्पिक, डिफ़ॉल्ट 100 |

Render खुद `PORT` देता है। Supabase Auth के सामान्य email confirmation flow में प्रोजेक्ट का Site URL अपने Render वेबसाइट URL पर रखें। हर विद्यार्थी अपना नाम और email से account बनाए। एडमिन के लिए `ADMIN_EMAILS` में उसी account का email रखें। एडमिन रिपोर्ट में सभी खातों के रिकॉर्ड दिखाई देते हैं। बिना database configuration के स्थानीय डेमो Render पर स्थायी नहीं रहेगा।

Supabase का default email sender केवल पहले से अनुमत टीम के email पर संदेश भेजता है और उसकी सीमा कम है। विद्यार्थियों के व्यापक self-signup के लिए अलग email delivery व्यवस्था की आवश्यकता हो सकती है। उसकी कीमत और सीमा अपनी सेवा में जाँचें। [Supabase email delivery](https://supabase.com/docs/guides/auth/auth-smtp)

## मुफ़्त AI विकल्प

### Render पर Cloudflare Workers AI

1. [Cloudflare dashboard](https://dash.cloudflare.com/) पर Free account बनाएँ।
2. Workers AI में **Use REST API** खोलें। **Create a Workers AI API Token** से token बनाएँ और Account ID कॉपी करें। [आधिकारिक प्रक्रिया](https://developers.cloudflare.com/workers-ai/get-started/rest-api/)
3. Render Environment में `CLOUDFLARE_ACCOUNT_ID` और `CLOUDFLARE_API_TOKEN` डालें। दोनों मिलने पर AI विकल्प अपने-आप उपलब्ध होता है। वास्तविक values इस फ़ोल्डर में न रखें।
4. ऐप `@cf/meta/llama-3.3-70b-instruct-fp8-fast` को PDF से निकला पाठ भेजता है। PDF का मूल चित्र स्थानीय OCR से पढ़ा जाता है। निजी जानकारी वाले नोट्स न भेजें।

Workers Free की वर्तमान दैनिक मात्रा 10,000 neurons है। यह प्रश्नों की निश्चित संख्या नहीं है। सीमा पूरी होने पर AI अनुरोध रुक सकता है। फिर Resume करें या स्थानीय मोड चुनें। Paid plan लेने पर अतिरिक्त उपयोग का शुल्क लग सकता है। [वर्तमान pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) और [सेवा की शर्तें](https://www.cloudflare.com/service-specific-terms-developer-platform/) देखें।

### बिना cloud key के

डिफ़ॉल्ट में कोई बाहरी AI key नहीं चाहिए। PDF से पाठ निकालकर स्थानीय तरीके से नोट्स और रिक्त-स्थान MCQ बनते हैं। यह extractive तरीका है और इसकी विषय पहचान सीमित हो सकती है। स्कैन में चित्र, गणितीय चिह्न और लिखावट की पहचान पर विशेष जाँच करें।

बेहतर सारांश के लिए अपना कंप्यूटर उपलब्ध हो तो [Ollama](https://ollama.com/download) इंस्टॉल करें और चलाएँ।

```sh
ollama run qwen3:4b
```

स्थानीय ऐप की `.env` फ़ाइल में `OLLAMA_URL=http://localhost:11434` और `OLLAMA_MODEL=qwen3:4b` रखें। फिर ऐप दोबारा शुरू करें। मॉडल डाउनलोड और कंप्यूटर की RAM/CPU की आवश्यकता होगी। यह स्थानीय AI विकल्प है और API key नहीं लेता। Ollama का structured output प्रयोग होता है। Render Free में 4B मॉडल चलाने के लिए पर्याप्त संसाधन होने की गारंटी नहीं है। Render पर बिना अलग उपलब्ध Ollama सेवा के OCR/extractive मोड चलता है। स्थानीय `localhost` Render से आपके कंप्यूटर को नहीं दर्शाता।

Google Gemini API की वर्तमान शर्तें 18 वर्ष से कम आयु के लोगों के लिए बनी API clients में उसके इस्तेमाल की अनुमति नहीं देतीं। इसलिए इस परियोजना में Gemini शामिल नहीं है। [Google की शर्तें](https://ai.google.dev/gemini-api/terms)

## सीमाएँ और अपेक्षाएँ

- असीमित मुफ्त उपयोग, शून्य त्रुटि या हर PDF के लिए 15 सेकंड की गारंटी संभव नहीं है। Render Free लगभग 15 मिनट की निष्क्रियता के बाद सो सकता है और फिर शुरू होने में करीब एक मिनट लग सकता है। इसकी स्थानीय फ़ाइलें स्थायी नहीं हैं। [Render Free](https://render.com/docs/free)
- Supabase Free में database की सीमा 500 MB है और निष्क्रिय प्रोजेक्ट pause हो सकते हैं। इस ऐप में मूल PDF भी database में रहती है। बैकअप और उपयोग की नियमित जाँच करें। [Supabase pricing](https://supabase.com/pricing)
- अपलोड सीमा डिफ़ॉल्ट 40 MB है। बड़े स्कैन और OCR में समय लग सकता है। पेज-दर-पेज परिणाम सहेजे जाते हैं। सर्वर रुकने पर नोट्स खोलकर Resume करें। एक समय में एक PDF प्रोसेस होती है।
- नोट्स और MCQ की तथ्यात्मक शुद्धता तथा सभी बोर्ड टॉपिक्स की पूर्णता शिक्षक से जाँचें। बोर्ड का चयन संदर्भ देता है। आधिकारिक पाठ्यक्रम से स्वतः मिलान नहीं होता। उत्तरों में त्रुटि संभव है।
- विद्यार्थी की निजी जानकारी वाली PDF अपलोड करने से बचें। नाम, मूल PDF, बनाए गए नोट्स, टेस्ट और गतिविधि रिकॉर्ड चुने गए database में रहते हैं। स्थानीय मोड में IP पते को पहचान के लिए संग्रहित नहीं किया जाता।

## परीक्षण

```sh
npm test
```


## तेज़ और क्रमिक PDF अपलोड

ब्राउज़र एक worker में PDF को अधिकतम आठ पेज के हिस्सों में बाँटता है। बड़े हिस्से और छोटे किए जाते हैं। हर हिस्सा मिलते ही सर्वर उसे सहेजकर पढ़ना शुरू करता है। नोट्स और उपलब्ध विषयवार MCQ क्रमशः दिखाई देते हैं। अपलोड रुकने पर वही मूल फ़ाइल चुनकर बाकी पेज भेज सकते हैं। डाउनलोड में सहेजे हुए पेजों से PDF फिर बनती है, इसलिए मूल PDF के कुछ दस्तावेज़-स्तरीय विवरण या इंटरैक्टिव तत्व बदल सकते हैं।

PDF.js टेक्स्ट पढ़ता है और स्कैन के लिए Tesseract OCR चलता है। बड़े स्कैन, AI की धीमी प्रतिक्रिया और मुफ़्त सर्वर की क्षमता से समय बढ़ सकता है। एक पेज का हिस्सा 12 MB से बड़ा होने पर उसे छोटा करना होगा। Render Free सेवा निष्क्रिय होने पर सो सकती है। यह बदलाव 502 या हर अपलोड के सफल होने की गारंटी नहीं देता। [Render Free सीमाएँ](https://render.com/docs/free)

Cloudflare और Ollama दोनों configured हों तो दो तक AI अनुरोध साथ चल सकते हैं और एक प्रदाता विफल होने पर दूसरे से प्रयास होता है। Ollama के लिए अलग उपलब्ध मशीन या सेवा चाहिए। किसी भी मुफ़्त प्रदाता की quota लागू रहती है। Google Gemini API की वर्तमान शर्तें 18 वर्ष से कम उम्र के लिए लक्षित या उनके उपयोग की संभावना वाली साइटों पर उपयोग की अनुमति नहीं देतीं। [Google की शर्तें](https://aistudio.google.com/docs/terms)

## Mailjet से confirmation email

1. [Mailjet](https://www.mailjet.com/) में खाता बनाकर sender email को verify करें।
2. Mailjet में Account settings → SMTP and SEND API settings से API Key और Secret Key लें।
3. Supabase → Authentication → Email / SMTP Settings में Custom SMTP चालू करें। Sender email में verified email और sender name में StudyNest डालें।
4. Host में `in-v3.mailjet.com`, Port में `587`, Username में Mailjet API Key और Password में Mailjet Secret Key भरें। Save करें।
5. Supabase में Site URL को अपने Render URL पर रखें। एक नए email से signup करके confirmation जाँचें। Mailjet तथा Supabase की भेजने की सीमाएँ लागू रहती हैं। Secret Key को chat या GitHub में न डालें।

[Mailjet SMTP guide](https://documentation.mailjet.com/hc/en-us/articles/360043229473-How-can-I-configure-my-SMTP-parameters) · [Supabase SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp)

कॉपी करने योग्य वेबसाइट निर्माण prompt के लिए PROJECT_PROMPT.md देखें।
