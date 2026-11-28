-- CreateIndex
CREATE INDEX "BeaconTripMapping_beaconId_latestBeaconReport_idx" ON "BeaconTripMapping"("beaconId", "latestBeaconReport" DESC);
