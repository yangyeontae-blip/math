// Restricted Windows runners can reject uv_os_get_passwd; this is only a test bootstrap.
import os from 'node:os';
import { syncBuiltinESMExports } from 'node:module';
try { os.userInfo(); } catch {
  os.userInfo = () => ({ username: 'berry-test', uid: -1, gid: -1, shell: null, homedir: os.tmpdir() });
  syncBuiltinESMExports();
}
