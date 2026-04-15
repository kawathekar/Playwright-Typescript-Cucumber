console.log('REQUIRE WRAPPER: importing LoginSteps via dynamic import');
(async () => {
  try {
    await import('../steps/LoginSteps.js');
    console.log('REQUIRE WRAPPER: LoginSteps imported successfully');
  } catch (e) {
    console.error('REQUIRE WRAPPER: failed to import LoginSteps', e);
    throw e;
  }
})();
export {};
