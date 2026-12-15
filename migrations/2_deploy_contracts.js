const Land = artifacts.require("Land");
const LandRegistry = artifacts.require("LandRegistry");

module.exports = function(deployer) {
  deployer.deploy(Land);
  deployer.deploy(LandRegistry);
};
