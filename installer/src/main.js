const { app, BrowserWindow, ipcMain } = require("electron");
const { exec } = require("child_process");
const si = require("systeminformation");

function runCommand(command) {
  return new Promise((resolve) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        resolve({
          ok: false,
          message: stderr || error.message
        });
      } else {
        resolve({
          ok: true,
          message: stdout.trim()
        });
      }
    });
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile("src/index.html");
}

app.whenReady().then(createWindow);

ipcMain.handle("check-requirements", async () => {
  const osInfo = await si.osInfo();
  const mem = await si.mem();
  const disk = await si.fsSize();

  const docker = await runCommand("docker --version");
  const git = await runCommand("git --version");
  const node = await runCommand("node --version");

  const totalRamGb = Math.round(mem.total / 1024 / 1024 / 1024);
  const mainDisk = disk[0];
  const diskFreeGb = mainDisk
      ? Math.round(mainDisk.available / 1024 / 1024 / 1024)
      : 0;

  return {
    os: {
      ok: true,
      message: `${osInfo.distro} ${osInfo.release}`
    },
    ram: {
      ok: totalRamGb >= 8,
      message: `${totalRamGb} GB RAM`
    },
    disk: {
      ok: diskFreeGb >= 20,
      message: `${diskFreeGb} GB libres`
    },
    docker,
    git,
    node
  };
});
