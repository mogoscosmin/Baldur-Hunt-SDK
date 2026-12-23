// The game reads no blockchain any more (crypto was removed in the mobile version). This empty stand-in keeps older calls harmless.
const Chain = { on: false, paint() { }, sign() { }, read() { }, set() { }, link: () => '', box: () => '', text: () => '', show: () => '', lack: () => '' };
