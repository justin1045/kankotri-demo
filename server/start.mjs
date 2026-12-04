import {connect} from './store.mjs';
import {createApp} from './app.mjs';
const port=Number(process.env.PORT || 4000);
await connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ek_j_dori');
const origin=process.env.PUBLIC_ORIGIN || 'http://localhost:'+port;
createApp({origin,corsOrigins:process.env.CORS_ORIGINS || '',inquiryMode:process.env.INQUIRY_MODE || 'preview'}).listen(port,process.env.HOST || '127.0.0.1',()=>{
  console.log('Invitation: '+origin+'/w/ek-j-dori');
  console.log('Studio:     '+origin+'/studio/ek-j-dori');
});
